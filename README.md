# SpeakUp

SpeakUp is an offline Windows app for practicing spoken English. Take a placement test, get a personal learning path, and talk through situations such as ordering coffee or preparing for an interview. The sidebar language picker switches the interface, exercise instructions, and spoken feedback between English and Russian. Dialogue prompts and examples are in English.

![SpeakUp home screen](verification/home-en.png)

[Personal learning path](verification/route.png) · [Hands-free voice practice](verification/live.png) · [Инструкция на русском](README.ru.md)

## How practice works

1. **Find your starting point.** The placement test has 20 questions on grammar, vocabulary, listening, and reading, plus two speaking prompts. It gives an approximate result up to C1 and identifies skills to work on.
2. **Follow your learning path.** SpeakUp picks two focus areas from your results. Answer independently in different situations to unlock a short skill check. The app brings back topics that need more practice.
3. **Speak in turns.** Start a voice dialogue and answer aloud. SpeakUp detects the pause at the end of your reply, then speaks an explanation and example if it finds an issue, or continues the conversation. Some scenarios branch based on what you say.

There are eight dialogue scenarios, including a café, airport, hotel, and job interview. In the pronunciation section, you can listen to a sample, record yourself, and compare the words SpeakUp recognized with the original phrase.

**Example voice feedback**

> You said, “How much it is?”
>
> Try “How much is it?”
>
> In a direct question with *be*, put *is* before the subject *it*.

## Run on Windows

**Download the Windows build.** Get `SpeakUp-win32-x64.zip` from [GitHub Releases](https://github.com/arsennyyy/speakup/releases/latest), extract the whole archive, and open `SpeakUp.exe`. Use a microphone for voice practice. The packaged app runs offline.

**Run from source.** Use Windows x64, Node.js 22.12 or later, and npm.

1. From `whisper-bin-x64.zip`, copy `whisper-cli.exe`, `ggml-base.dll`, `ggml-cpu.dll`, `ggml.dll`, and `whisper.dll` into `runtime/`. [whisper.cpp v1.9.0](https://github.com/ggml-org/whisper.cpp/releases/tag/v1.9.0)
2. Download `ggml-base.en-q5_1.bin` into the same folder. [Whisper model file](https://huggingface.co/ggerganov/whisper.cpp/blob/main/ggml-base.en-q5_1.bin)
3. Run these commands in PowerShell from the project root.

   ```powershell
   npm.cmd ci
   .\node_modules\.bin\install-electron.cmd
   npm.cmd start
   ```

Run `npm.cmd run package` to build the Windows distribution. It writes to `SpeakUp-win32-x64/`. The speech engine, model, and the two license files in `runtime/` are bundled with the executable.

## Project layout

- `src/` contains the Electron app, dialogue scripts, feedback rules, and learning path logic.
- `assets/audio-neural/` contains the generated audio for dialogue and feedback.
- `tools/` contains scripts for preparing audio and packaging the app.
- `verification/` contains screenshots, a synthetic microphone recording, and tests.

Run `npm.cmd test` to check placement, learning paths, feedback rules, bundled audio, and local recognition. Run `node verification/desktop.mjs --packaged` to test the packaged app through Playwright with the synthetic microphone recording. The end-to-end checks cover automatic turn-taking, spoken feedback, and progress persistence.

## Speech and privacy

SpeakUp runs recognition locally with whisper.cpp. Microphone recordings are processed in memory. Placement results, the learning path, and practice history are saved in the local `profile/` folder. Placement is an estimate, and the short checks confirm practice of specific skills. Feedback follows scripted scenarios and built-in rules.

English audio was generated with Kokoro. Russian feedback uses Silero’s Xenia voice. See the [Silero voice notice](assets/NOTICE-silero-voice.txt), [Silero license](assets/LICENSE-silero.txt), and [Kokoro license](assets/LICENSE-kokoro.txt) for attribution and terms. [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) · [Silero](https://github.com/snakers4/silero-models#licence)
