/* =========================================================
   reels-data.js: the YouTube Shorts shown in "Customer Stories in Action" on the homepage (main.js draws the cards, in this order).
   To add or change a video: add a line with the video id (the part after /shorts/ in the link), the small label on the card and, for the
   picture, a file thumb_<id>.jpg in the project root (1280x720; download https://i.ytimg.com/vi/<id>/maxresdefault.jpg).
   A card opens the video in the pop-up player (openVideoModal in main.js). Any other part of the link (?si=...) is not needed.
   ========================================================= */
window.HOME_REELS = [
  { id: 'VyuJlucHe5k', tag: 'Real Customer Reviews', url: 'https://youtube.com/shorts/VyuJlucHe5k' },
  { id: 'ESMJCciL9Rk', tag: 'Real Customers, Real Reviews', url: 'https://youtube.com/shorts/ESMJCciL9Rk' },
  { id: 'D8cyKsu4w84', tag: '100% Homestyle Indian Taste', url: 'https://youtube.com/shorts/D8cyKsu4w84' },
  { id: 'hveTAhjX3zk', tag: 'Comforting Dal Khichdi', url: 'https://youtube.com/shorts/hveTAhjX3zk' },
  { id: '248l3FWQ5ls', tag: 'Gajar Ka Halwa Dessert', url: 'https://youtube.com/shorts/248l3FWQ5ls' }
];
