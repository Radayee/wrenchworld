// WRENCHWORLD — станция «Калейдоскоп» 107.9: 20 слотов под твои 8-битные версии.
// Порядок = номера 01..20. Чтобы подключить песню, впиши имя файла в `file` (файл положи в эту же папку).
//   file:  'ИМЯ.mp3'   — готовая запись (mp3 / ogg / wav). Пусто '' — слот-заглушка.
//   synth: function (c, out, t0) { ...; return ДЛИТЕЛЬНОСТЬ_В_СЕКУНДАХ; }
//          — вместо файла можно сыграть мелодию кодом на WebAudio, как в js/audio.js и js/radio.js:
//          c = AudioContext, out = вход громкости станции (подключай свои узлы сюда), t0 = c.currentTime + 0.05.
//          synth важнее file. Подробности — README.md рядом.
// band / title — только для твоей справки и для списка «угадано»; игра их на экран в эфир не выводит.
// Ответы, которые принимает игра, лежат в js/radio64.js (Q.SONGS[i].a), в том же порядке.
(function (WW) {
  WW.KALEIDO = [
    { n: 1,  band: 'Kino',             title: 'Спокойная ночь',               file: '', synth: null },
    { n: 2,  band: 'The Rolling Stones', title: 'Paint It Black',             file: '', synth: null },
    { n: 3,  band: 'The Smiths',       title: 'There Is a Light That Never Goes Out', file: '', synth: null },
    { n: 4,  band: 'The Cars',         title: 'Drive',                        file: '', synth: null },
    { n: 5,  band: 'Queen',            title: 'Bohemian Rhapsody',            file: '', synth: null },
    { n: 6,  band: 'The Beatles',      title: 'Yesterday',                    file: '', synth: null },
    { n: 7,  band: 'Nirvana',          title: 'Smells Like Teen Spirit',      file: '', synth: null },
    { n: 8,  band: 'Led Zeppelin',     title: 'Stairway to Heaven',           file: '', synth: null },
    { n: 9,  band: 'Eagles',           title: 'Hotel California',             file: '', synth: null },
    { n: 10, band: 'Pink Floyd',       title: 'Another Brick in the Wall',    file: '', synth: null },
    { n: 11, band: 'AC/DC',            title: 'Highway to Hell',              file: '', synth: null },
    { n: 12, band: "Guns N' Roses",    title: "Sweet Child o' Mine",          file: '', synth: null },
    { n: 13, band: 'Metallica',        title: 'Enter Sandman',                file: '', synth: null },
    { n: 14, band: 'Dire Straits',     title: 'Money for Nothing',            file: '', synth: null },
    { n: 15, band: 'a-ha',             title: 'Take On Me',                   file: '', synth: null },
    { n: 16, band: 'Depeche Mode',     title: 'Enjoy the Silence',            file: '', synth: null },
    { n: 17, band: 'The Police',       title: 'Every Breath You Take',        file: '', synth: null },
    { n: 18, band: 'U2',               title: 'With or Without You',          file: '', synth: null },
    { n: 19, band: 'Scorpions',        title: 'Wind of Change',               file: '', synth: null },
    { n: 20, band: 'The Doors',        title: 'Riders on the Storm',          file: '', synth: null }
  ];
})(globalThis.WW = globalThis.WW || {});
