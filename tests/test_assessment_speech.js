const assert = require('node:assert/strict');
const test = require('node:test');
const { speak } = require('../frontend/static/js/assessment_speech.js');

test('assessment speech speaks the response and reports playback lifecycle', () => {
    const originalSynthesis = global.speechSynthesis;
    const originalUtterance = global.SpeechSynthesisUtterance;
    const calls = [];
    global.SpeechSynthesisUtterance = class {
        constructor(text) { this.text = text; }
    };
    global.speechSynthesis = {
        cancel: () => calls.push('cancel'),
        getVoices: () => [{ lang: 'en-IN' }],
        speak: utterance => calls.push(utterance)
    };

    try {
        const lifecycle = [];
        assert.equal(speak('  Tell me more.  ', {
            onStart: () => lifecycle.push('start'),
            onEnd: () => lifecycle.push('end')
        }), true);

        assert.equal(calls[0], 'cancel');
        assert.equal(calls[1].text, 'Tell me more.');
        assert.equal(calls[1].voice.lang, 'en-IN');
        calls[1].onstart();
        calls[1].onend();
        assert.deepEqual(lifecycle, ['start', 'end']);
    } finally {
        if (originalSynthesis === undefined) delete global.speechSynthesis;
        else global.speechSynthesis = originalSynthesis;
        if (originalUtterance === undefined) delete global.SpeechSynthesisUtterance;
        else global.SpeechSynthesisUtterance = originalUtterance;
    }
});

test('assessment speech reports unsupported browsers without speaking', () => {
    const originalSynthesis = global.speechSynthesis;
    const originalUtterance = global.SpeechSynthesisUtterance;
    global.speechSynthesis = undefined;
    global.SpeechSynthesisUtterance = undefined;

    try {
        assert.equal(speak('A response'), false);
        assert.equal(speak('  '), false);
    } finally {
        if (originalSynthesis === undefined) delete global.speechSynthesis;
        else global.speechSynthesis = originalSynthesis;
        if (originalUtterance === undefined) delete global.SpeechSynthesisUtterance;
        else global.SpeechSynthesisUtterance = originalUtterance;
    }
});
