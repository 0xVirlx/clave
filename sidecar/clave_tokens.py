#!/usr/bin/env python3
"""Clave's optional helper: how much the running turn of a thread has generated so far.

T3 Code does not send streaming reasoning to the interface, but it does save it. This reads
that database read-only and answers GET /<thread id> with a character count, never the text.
"""
import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DATABASE = os.environ.get("CLAVE_T3_DB", os.path.expanduser("~/.t3/userdata/statev2.sqlite"))
PORT = int(os.environ.get("CLAVE_PORT", "47733"))


def generated(thread):
    connection = sqlite3.connect(f"file:{DATABASE}?mode=ro", uri=True, timeout=1)
    try:
        row = connection.execute(
            "select provider_turn_id from orchestration_v2_projection_provider_turns "
            "where thread_id = ? and status = 'running' order by rowid desc limit 1",
            (thread,),
        ).fetchone()
        if row is None:
            return {"turn": None, "chars": 0}
        chars = connection.execute(
            "select coalesce(sum(coalesce(length(json_extract(payload_json, '$.text')), 0) "
            "+ coalesce(length(json_extract(payload_json, '$.input')), 0)), 0) "
            "from orchestration_v2_projection_turn_items "
            "where thread_id = ? and provider_turn_id = ? and type != 'user_message'",
            (thread, row[0]),
        ).fetchone()[0]
        return {"turn": row[0], "chars": chars}
    finally:
        connection.close()


class Handler(BaseHTTPRequestHandler):
    seen = set()

    def do_GET(self):
        # A web page must not be able to ask; the app and localhost may.
        origin = self.headers.get("Origin", "")
        host = self.headers.get("Host", "")
        if origin not in self.seen:
            self.seen.add(origin)
            print(f"first request from {origin or 'no origin'}", flush=True)
        web = origin.startswith("http") and not origin.startswith(("http://127.0.0.1", "http://localhost"))
        if web or not host.startswith(("127.0.0.1", "localhost")):
            self.send_error(403)
            return
        try:
            body = json.dumps(generated(self.path.strip("/"))).encode()
        except sqlite3.Error:
            self.send_error(503)
            return
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", origin or "null")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin") or "null")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.end_headers()

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
