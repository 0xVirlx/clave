<p align="center">
  <img src="docs/hero.png" alt="Clave: a dark T3 Code thread with a violet edge around the composer and a tok/s meter beside the model picker" width="100%">
</p>

<p align="center">
  <img alt="T3 Code desktop Nightly 0.1.18" src="https://img.shields.io/badge/T3%20Code-Nightly%200.1.18-a78bfa?style=flat-square">
  <img alt="Built on refurnish" src="https://img.shields.io/badge/built%20on-refurnish-7c3aed?style=flat-square">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-4c1d95?style=flat-square">
</p>

<p align="center"><sub>Real screenshots of Clave running on a throwaway project with made-up data.</sub></p>

# Clave

A personal custom frontend for the [T3 Code](https://github.com/pingdotgg/t3code) desktop app, built on [refurnish](https://github.com/maria-rcks/refurnish) by [maria-rcks](https://github.com/maria-rcks).

Unofficial. Not affiliated with, endorsed by or maintained by T3 Tools, Inc. or maria-rcks.

## What it adds to refurnish

- A tok/s meter next to the model picker, with a small live chart.
- An accent-colored edge around the composer.
- The provider's logo at the end of each sidebar row.
- The machine name on every sidebar row, this one included.
- A fixed time column in custom sidebar rows.
- Threads without a project read "No project", with its icon, instead of "Idle".
- The Nightly sidebar artwork is hidden.

Everything else is refurnish (build `9ca7bd53383`).

## Screenshots

**The composer**, with the meter beside the model picker:

![The composer with a violet edge and a tok/s meter beside Sonnet 5.6, Medium and Full access](docs/composer.png)

**The sidebar**, with what each thread is waiting for:

<img src="docs/sidebar.png" alt="Sidebar grouped into Needs you, Idle and Working" width="360">

**A finished reply**:

![A thread with a reply, a table and the details card](docs/app-done.png)

## Install

Built for T3 Code desktop Nightly `0.1.18-nightly.*`. Other versions may not work.

1. Clone this repository.
2. In T3 Code, choose **View → Use Custom Frontend… → Browse…** and pick the `app` folder.
3. Choose **Trust and Use** only if you trust the source: a custom frontend has full desktop access, including conversations and commands.

**View → Restore Bundled Frontend** switches back.

The sidebar uses refurnish's stock two-line rows. Arranging the thread row yourself in Settings → Appearance replaces that design.

## About the tok/s figure

It is an approximation. While a reply streams it is estimated from the text on screen (marked `~`); once it finishes, output tokens are the provider's count, minus an estimate of tool arguments, divided by turn time without tools. When a provider reports no count, tokens are estimated from text and the figure is marked `~`. The idea of one pooled, decayed rate comes from the meter in [oh-my-pi](https://github.com/can1357/oh-my-pi).

### Optional: live figure while the model thinks

T3 Code saves streaming reasoning but does not send it to the interface. `sidecar/clave_tokens.py` reads T3's database read-only and serves only a character count on `127.0.0.1:47733`, which lets the meter keep moving. It needs Python 3; on Linux:

```sh
systemctl --user enable --now "$PWD/sidecar/clave-tokens.service"
```

The service file expects the clone at `~/Projects/clave`. Without it the meter works from what is on screen. Remove it with `systemctl --user disable --now clave-tokens`.

## What is in the repository

`app/` holds the compiled bundle. refurnish's source is not published, so the changes are direct patches: `app/clave-*.js`, one line in `app/assets/ChatView-Ch_5kLXp.js`, two fallbacks in `app/assets/main-gkDmiIhw.js`, and a `<style>` block and script tag in `app/index.html`. refurnish updates do not apply automatically.

## Credits

- **T3 Code** by T3 Tools Inc., MIT. See [LICENSE](LICENSE).
- **refurnish** by maria-rcks: a modified version of T3 Code's web interface.
- Libraries and fonts: [THIRD-PARTY.md](THIRD-PARTY.md), `app/third-party-licenses.json` and `app/pierre-icons-LICENSE.txt`.

T3 Code and the T3 logo are trademarks of T3 Tools, Inc.
