export default {
  multipass: true,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // Symbol ids are referenced from the page (<use href="logo.svg#…">), not inside this file.
          cleanupIds: false,
          // Unused <symbol>s count as hidden; these are the whole point of the sprite.
          removeHiddenElems: false,
        },
      },
    },
  ],
};
