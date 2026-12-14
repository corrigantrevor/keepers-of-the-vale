# Third-party notices

Keepers of the Vale uses the following third-party material. Each keeps its own license, and nothing here changes those terms.

## Voices

The spoken lines in `public/voice/` were recorded ahead of time with the Kokoro text-to-speech model.

- **Kokoro-82M** model weights and voices, by hexgrad. Apache License 2.0. https://huggingface.co/hexgrad/Kokoro-82M (code: https://github.com/hexgrad/kokoro)
- **kokoro-onnx**, by thewh1teagle, used to run the model. MIT License. https://github.com/thewh1teagle/kokoro-onnx

The model card states that Kokoro was trained on permissive or non-copyrighted audio, including some Creative Commons Attribution sources listed there. The model files themselves are not included in this repository; they are downloaded separately to re-record the voices.

## Fonts

The game loads these fonts from Google Fonts when it runs. They are not included in this repository.

- **Cinzel Decorative**, SIL Open Font License 1.1. https://fonts.google.com/specimen/Cinzel+Decorative
- **Nunito**, SIL Open Font License 1.1. https://fonts.google.com/specimen/Nunito

## Test tools

The headless play-through tests in `tests/` install these from npm. They are not part of the game and are not included in this repository.

- **jsdom**, MIT License.

## Other build tools

These run only on the developer's computer when the voices are re-recorded. They are not included in this repository or in the published game: ffmpeg, espeak-ng (used by kokoro-onnx for pronunciation), the Python packages soundfile and numpy.

## Original work

Everything else in this repository, including the game design, writing, code, art drawn in code, and the music generated in code, is the original work of Trevor J. Corrigan. See LICENSE and LICENSE-CONTENT.
