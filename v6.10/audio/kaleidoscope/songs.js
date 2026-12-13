// WRENCHWORLD — станция «Калейдоскоп» 107.9: 20 песен. Порядок в этом списке = порядок эфира (по кругу).
// Чтобы заменить песню, положи файл в эту папку и впиши имя в `file`. Пусто '' — слот-заглушка.
//   synth: function (c, out, t0) { ...; return ДЛИТЕЛЬНОСТЬ_В_СЕКУНДАХ; } — вместо файла можно сыграть мелодию кодом на WebAudio
//          (c = AudioContext, out = вход громкости станции, t0 = c.currentTime + 0.05). synth важнее file. См. README.md рядом.
// band / title — для справки и для списка «угадано». Ответы и подсказки лежат в js/radio64.js (Q.SONGS), в том же порядке.
(function (WW) {
  WW.KALEIDO = [
    { n: 1, band: 'a-ha', title: 'Take On Me', file: "01-a-ha-take-on-me.mp3", synth: null },
    { n: 2, band: 'The Cars', title: 'Drive', file: "02-the-cars-drive.mp3", synth: null },
    { n: 3, band: 'The Rolling Stones', title: 'Paint It Black', file: "03-the-rolling-stones-paint-it-black.mp3", synth: null },
    { n: 4, band: 'The Doors', title: 'Riders on the Storm', file: "04-the-doors-riders-on-the-storm.mp3", synth: null },
    { n: 5, band: 'The Beatles', title: 'Yesterday', file: "05-the-beatles-yesterday.mp3", synth: null },
    { n: 6, band: 'Dire Straits', title: 'Money for Nothing', file: "06-dire-straits-money-for-nothing.mp3", synth: null },
    { n: 7, band: 'Queen', title: 'Bohemian Rhapsody', file: "07-queen-bohemian-rhapsody.mp3", synth: null },
    { n: 8, band: 'Scorpions', title: 'Wind of Change', file: "08-scorpions-wind-of-change.mp3", synth: null },
    { n: 9, band: 'The Police', title: 'Every Breath You Take', file: "09-the-police-every-breath-you-take.mp3", synth: null },
    { n: 10, band: 'Nirvana', title: 'Smells Like Teen Spirit', file: "10-nirvana-smells-like-teen-spirit.mp3", synth: null },
    { n: 11, band: 'Eagles', title: 'Hotel California', file: "11-eagles-hotel-california.mp3", synth: null },
    { n: 12, band: 'Led Zeppelin', title: 'Stairway to Heaven', file: "12-led-zeppelin-stairway-to-heaven.mp3", synth: null },
    { n: 13, band: 'The Smiths', title: 'There Is a Light That Never Goes Out', file: "13-the-smiths-there-is-a-light-that-never.mp3", synth: null },
    { n: 14, band: 'Depeche Mode', title: 'Enjoy the Silence', file: "14-depeche-mode-enjoy-the-silence.mp3", synth: null },
    { n: 15, band: 'Pink Floyd', title: 'Another Brick in the Wall', file: "15-pink-floyd-another-brick-in-the-wall.mp3", synth: null },
    { n: 16, band: 'Metallica', title: 'Enter Sandman', file: "16-metallica-enter-sandman.mp3", synth: null },
    { n: 17, band: 'Kino', title: 'Спокойная ночь', file: "17-kino-spokoynaya-noch.mp3", synth: null },
    { n: 18, band: 'The Cure', title: 'Lovesong', file: "18-the-cure-lovesong.mp3", synth: null },
    { n: 19, band: 'U2', title: 'With or Without You', file: "19-u2-with-or-without-you.mp3", synth: null },
    { n: 20, band: 'AC/DC', title: 'Highway to Hell', file: "20-ac-dc-highway-to-hell.mp3", synth: null }
  ];
})(globalThis.WW = globalThis.WW || {});
