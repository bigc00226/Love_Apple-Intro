/* words.js — the words of the opening film (index.html). Edit the text here; nothing else needs to change.
   Lines break where \n is written. Seconds count from the start of each scene. */
window.Story = Object.assign(window.Story || {}, {
  TOP: {
    YEAR: '2027',
    GREETING: 'あけまして\nおめでとうございます',
    STORY_URL: 'story.html',
    /* name on the chapter dots, captions [text, from, to, 'low' = near the lower edge]. \n in a caption breaks the line on phones only */
    SCENES: {
      year: { name: '2027年 新年' },
      family: { name: '家族と', cap: [['家族と過ごす、お正月。', 0.7, 8.2]] },
      friends: { name: '友だちと', cap: [['友だちと、思いっきり遊ぶ日。', 1.0, 5.6]] },
      love: { name: '大好きな人と', cap: [['大好きな人と、ふたりの時間。', 0.9, 3.35]] },
      idea: { name: 'ひらめき', cap: [['大切な人の笑顔を、\nもっと増やしたい。', 0.9, 4.4, 'low'], ['仕事を、依頼しよう！', 7.3, 11.9]] },
      apply: { name: '応募者', cap: [['応募が、続々と届きました。', 1.3, 5.6], ['お願いしたいのは…', 5.9, 8.9]] },
      talk: { name: 'メッセージ', cap: [['メッセージで、ご相談。', 0.6, 16.0]] },
      next: { name: 'この続き' },
    },
    /* speech bubbles: c = お客様, m = Love_Apple */
    SAY: [
      { scene: 'year', who: 'm', from: 5.5, to: 9.3, side: 'phone', text: '2027年も、\nよろしくお願いします！' },
      { scene: 'friends', who: 'c', from: 6.1, to: 7.55, text: 'わぁーっ！' },
      { scene: 'idea', who: 'c', from: 4.75, to: 5.9, text: 'そうだ！', side: 'wide' },
      { scene: 'apply', who: 'c', from: 9.6, to: 13.0, text: 'Love_Appleさんに、\nお願いしたい！' },
    ],
    /* the form the client fills in on the computer */
    FORM: { title: 'お仕事を依頼する', what: '新しいサービスを作りたい！', more: 'はじめての依頼です。\n一緒に考えてくれる方、\nお待ちしています。', send: '依頼を公開する', done: '公開しました！' },
    /* the people who apply. They are all invented */
    PEOPLE: [['ねこ工房', 'デザインが得意', 'cat'], ['うさぎ堂', 'スピード対応', 'rabbit'], ['きつねラボ', 'アプリ開発', 'fox'], ['パンダ製作所', '設計が得意', 'panda'], ['いぬコード', '毎日ご報告', 'dog'], ['コアラ企画', '企画から対応', 'koala'], ['ペンギン屋', '運用もおまかせ', 'penguin'], ['ひよこ商店', '小さな依頼も', 'chick'], ['かえる舎', '動画も作れます', 'frog'], ['ぶたデザイン', 'ロゴが得意', 'pig'], ['りすワークス', 'コツコツ丁寧', 'squirrel']],
    ME: ['Love_Apple', '最初から最後まで、\nていねいに。'],
    /* the chat. [who, seconds, text] */
    CHAT: [
      ['c', 1.6, 'はじめまして！\n新しいサービスを作りたいです。'],
      ['m', 4.0, 'はじめまして、Love_Appleです。\nぜひ、お手伝いさせてください！'],
      ['c', 6.8, 'はじめての依頼で、\n少し不安です…'],
      ['m', 9.4, '大丈夫です！\n最初から最後まで、\n一緒に進めます。'],
      ['c', 12.0, '安心しました。\nよろしくお願いします！'],
      ['m', 14.2, 'では、進め方をご案内しますね！'],
    ],
  },
});
