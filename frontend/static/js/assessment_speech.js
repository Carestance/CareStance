(function (root) {
  let activeUtteranceId = 0;

  function speak(text, callbacks = {}) {
    const content = typeof text === "string" ? text.trim() : "";
    const synthesis = root.speechSynthesis;
    if (
      !content
      || !synthesis
      || typeof synthesis.speak !== "function"
      || typeof root.SpeechSynthesisUtterance !== "function"
    ) {
      return false;
    }

    const utteranceId = ++activeUtteranceId;
    synthesis.cancel();
    const utterance = new root.SpeechSynthesisUtterance(content);
    const voices = typeof synthesis.getVoices === "function" ? synthesis.getVoices() : [];
    utterance.voice = voices.find(voice => voice.lang === "en-IN")
      || voices.find(voice => voice.lang && voice.lang.startsWith("en"))
      || voices[0]
      || null;

    const notify = (callback, event) => {
      if (utteranceId !== activeUtteranceId) return;
      activeUtteranceId += 1;
      if (typeof callback === "function") callback(event);
    };
    utterance.onstart = event => {
      if (utteranceId === activeUtteranceId && typeof callbacks.onStart === "function") {
        callbacks.onStart(event);
      }
    };
    utterance.onend = event => notify(callbacks.onEnd, event);
    utterance.onerror = event => notify(callbacks.onError, event);

    synthesis.speak(utterance);
    return true;
  }

  const api = { speak };
  root.AssessmentSpeech = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
