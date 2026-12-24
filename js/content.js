/* ==========================================================================
   content.js — ALL the words on the cards live here, written by us.
   No AI, nothing generated. To change a question, edit it here.

   Each category has:
     key       short id used in links
     emoji     shown on the category tile
     label     what the sender taps ("My best friend")
     tagline   one line under the label on the landing page
     title     the title slide of the finished card ("To my ride or die")
     theme     the red-to-green gradient for that category's card
     prompts   five sentences the sender finishes. The sender's words go
               right after `q`. `hint` is the grey example inside the box.
               The FIRST THREE are used for the Quick path.

   (This is a .js file so the site opens straight from a folder. When the
   backend is live, this same object can be moved into a .json file.)
   ========================================================================== */

window.PADIMI = window.PADIMI || {};

window.PADIMI.categories = [

  {
    key: "partner",
    emoji: "\u2764\uFE0F",
    label: "My partner",
    tagline: "Say what you don't say enough",
    title: "To my better half",
    theme: { a: "#a2313a", mid: "#3a1a20", midAt: 52, b: "#16382b", angle: 158 },
    prompts: [
      { q: "The moment I knew you were special was when you", hint: "remembered my favourite meal without me asking" },
      { q: "You make me feel loved whenever you", hint: "check on me before I even say I'm tired" },
      { q: "One moment with you I'll never forget is when we", hint: "got caught in the rain and just laughed" },
      { q: "I don't say it enough, but I'm so grateful that you", hint: "stayed when things got hard" },
      { q: "In the coming year, I hope we", hint: "travel somewhere new together" }
    ]
  },

  {
    key: "best-friend",
    emoji: "\uD83E\uDEC2",
    label: "My best friend",
    tagline: "For the one who always shows up",
    title: "To my ride or die",
    theme: { a: "#8f2a2a", mid: "#26201c", midAt: 48, b: "#1b4333", angle: 148 },
    prompts: [
      { q: "I'm so glad you're my friend because you always", hint: "know when I'm not okay" },
      { q: "One memory with you that always makes me smile is when we", hint: "danced in the car and forgot where we were going" },
      { q: "You showed me what a true friend is when you", hint: "showed up at my door without being asked" },
      { q: "If there's one thing I want you to know, it's", hint: "that I'd choose you every time" },
      { q: "My wish for you in the coming year is that you", hint: "finally get the peace you deserve" }
    ]
  },

  {
    key: "parent",
    emoji: "\uD83E\uDD0D",
    label: "My mum or dad",
    tagline: "Thank them out loud",
    title: "To the one who raised me",
    theme: { a: "#7d2428", mid: "#1d2a22", midAt: 36, b: "#245240", angle: 165 },
    prompts: [
      { q: "One thing I'll always be grateful to you for is how you", hint: "never stopped believing in me" },
      { q: "A lesson you taught me that I'll never forget is to", hint: "always be honest, even when it's hard" },
      { q: "One of my favourite memories with you is when we", hint: "cooked together on Christmas morning" },
      { q: "Something I admire about you but don't say enough is how you", hint: "stay calm when everything is falling apart" },
      { q: "More than anything, I wish that in the coming year you", hint: "rest more and worry less" }
    ]
  },

  {
    key: "sibling",
    emoji: "\uD83D\uDC4A",
    label: "My sibling",
    tagline: "Nobody knows your story like they do",
    title: "To my forever teammate",
    theme: { a: "#9b3030", mid: "#2b211c", midAt: 44, b: "#1f4a36", angle: 128 },
    prompts: [
      { q: "Having you as my sibling means I always have someone who", hint: "knows my whole story" },
      { q: "One childhood memory with you I'll never forget is when we", hint: "hid from Mum after breaking something" },
      { q: "You always make me laugh when you", hint: "do that impression of Dad" },
      { q: "I'm proud of you because you", hint: "kept going when it got tough" },
      { q: "Next year, I hope we finally get to", hint: "take that trip we keep talking about" }
    ]
  },

  {
    key: "crush",
    emoji: "\uD83D\uDC40",
    label: "Someone I'm crushing on",
    tagline: "Finally say it, gently",
    title: "To someone I can't stop thinking about",
    theme: { a: "#6d1a2c", mid: "#2a1620", midAt: 60, b: "#173a2d", angle: 172 },
    prompts: [
      { q: "The first thing that caught my attention about you was the way you", hint: "laughed at your own joke" },
      { q: "I can't stop thinking about how you", hint: "light up when you talk about what you love" },
      { q: "You probably don't realise it, but I love it when you", hint: "smile before you say hello" },
      { q: "If I could spend a perfect day with you, we'd", hint: "eat suya and talk until sunset" },
      { q: "Something I've been too nervous to tell you is", hint: "that you make my days better" }
    ]
  },

  {
    key: "colleague",
    emoji: "\uD83D\uDCBC",
    label: "My favourite colleague",
    tagline: "For the one who made Mondays easier",
    title: "To my favourite person at work",
    theme: { a: "#8a2a2e", mid: "#1d2a24", midAt: 30, b: "#1c4535", angle: 140 },
    prompts: [
      { q: "Work is so much better with you around because you", hint: "make even Monday meetings fun" },
      { q: "One work moment with you I'll never forget is when we", hint: "finished that deadline at midnight and laughed about it" },
      { q: "Something I genuinely appreciate about you is how you", hint: "always share the credit" },
      { q: "I've learned a lot from you, especially how to", hint: "stay calm under pressure" },
      { q: "My wish for your career and life in the coming year is that you", hint: "get the promotion and the rest you deserve" }
    ]
  },

  {
    key: "special-year",
    emoji: "\u2728",
    label: "Someone who made my year special",
    tagline: "Thank the person behind your year",
    title: "To the one who made my year",
    theme: { a: "#1c4535", mid: "#26201c", midAt: 55, b: "#8f2a2a", angle: 150 },
    prompts: [
      { q: "My year wouldn't have been the same without you because you", hint: "believed in me when I didn't" },
      { q: "One moment this year when I felt especially grateful for you was when you", hint: "showed up when I needed help the most" },
      { q: "You made a real difference in my life when you", hint: "gave me a chance" },
      { q: "If I could thank you for one thing, it would be how you", hint: "made me feel seen" },
      { q: "I hope this coming year gives you", hint: "everything you've been praying for" }
    ]
  },

  {
    key: "miss",
    emoji: "\uD83D\uDD6F\uFE0F",
    label: "Someone I miss",
    tagline: "For someone far away",
    title: "To someone I miss",
    theme: { a: "#173a2d", mid: "#21201f", midAt: 50, b: "#7d2428", angle: 170 },
    prompts: [
      { q: "One thing I miss most about you is how you", hint: "laugh until you cry" },
      { q: "Whenever I think about us, I remember when we", hint: "stayed up all night talking" },
      { q: "If we could spend one day together right now, we'd", hint: "cook, eat and talk for hours" },
      { q: "Even though we're apart, I want you to know that I", hint: "think about you every day" },
      { q: "The first thing I want us to do when we see each other again is", hint: "hug for a very long time" }
    ]
  }

];


/* ==========================================================================
   Christmas personality quiz — questions and the five possible results.
   Placeholder wording written by us. Edit freely.
   Each option is [text, resultKey].
   ========================================================================== */

window.PADIMI.quiz = {

  questions: [
    {
      q: "It's 24 December. Where are we finding you?",
      options: [
        ["At the market, still bargaining", "legend"],
        ["In the kitchen, stirring something big", "cook"],
        ["Deciding what to wear tonight", "owambe"],
        ["Wrapping the last gift, label and all", "gifter"],
        ["Under a blanket, planning to do nothing", "cosy"]
      ]
    },
    {
      q: "Pick the soundtrack for the drive home.",
      options: [
        ["Something with a beat I can dance to", "owambe"],
        ["Whatever is playing in my head, I'm thinking about the menu", "cook"],
        ["A slow one with the lights low", "cosy"],
        ["The playlist I made for exactly this drive", "gifter"],
        ["Whatever the radio gives me, I can't choose right now", "legend"]
      ]
    },
    {
      q: "How does your Christmas shopping go?",
      options: [
        ["Early. There's a list, and the list has a list", "gifter"],
        ["On the day itself, with prayers", "legend"],
        ["The outfit first, the rest later", "owambe"],
        ["Mostly ingredients", "cook"],
        ["Online, from my bed", "cosy"]
      ]
    },
    {
      q: "Your perfect Christmas Day looks like:",
      options: [
        ["A party, then another party", "owambe"],
        ["A full table and a loud house", "cook"],
        ["A good film and the people I love", "cosy"],
        ["Watching everyone open what I picked", "gifter"],
        ["I'll decide after I wake up", "legend"]
      ]
    },
    {
      q: "What do people say about you in December?",
      options: [
        ["\"Where are you? The party has started!\"", "owambe"],
        ["\"Please send me the recipe\"", "cook"],
        ["\"You're so thoughtful\"", "gifter"],
        ["\"Somehow, they always arrive just in time\"", "legend"],
        ["\"They've gone quiet again\"", "cosy"]
      ]
    },
    {
      q: "Pick a Christmas smell.",
      options: [
        ["Jollof on the fire", "cook"],
        ["Fresh perfume and new fabric", "owambe"],
        ["A candle and a bit of woodsmoke", "cosy"],
        ["New wrapping paper", "gifter"],
        ["Petrol and traffic", "legend"]
      ]
    }
  ],

  results: {
    owambe: {
      title: "The Owambe Warrior",
      text: "You treat Christmas like a festival. If there's music, you're already on the dance floor, and somebody's aunty has already adopted you for the evening.",
      traits: ["Never leaves before the last song", "Outfit planned since October", "Finds the food line first"],
      theme: { a: "#9b3030", mid: "#2b211c", midAt: 45, b: "#1f4a36", angle: 140 }
    },
    cook: {
      title: "The Jollof General",
      text: "The kitchen runs on your word. Pots, plates, a long table and everybody fed twice: that's how you say Merry Christmas.",
      traits: ["Tastes everything, twice", "Owns the big pot", "Hears \"is it ready?\" every ten minutes"],
      theme: { a: "#7d2428", mid: "#1d2a22", midAt: 38, b: "#245240", angle: 160 }
    },
    cosy: {
      title: "The Candlelight Keeper",
      text: "A blanket, a film, soft light and the people you love in the same room. You protect the peace, and everybody is better for it.",
      traits: ["Phone on silent by 6pm", "Has a favourite blanket", "Best at doing nothing well"],
      theme: { a: "#173a2d", mid: "#21201f", midAt: 50, b: "#7d2428", angle: 170 }
    },
    gifter: {
      title: "The Gift Wizard",
      text: "You remembered what everyone wanted back in March. Your wrapping is neat, your labels are handwritten and your timing is perfect.",
      traits: ["Keeps a gift list", "Wraps like it's an art form", "Loves the unwrapping more than the opening"],
      theme: { a: "#8a2a2e", mid: "#1d2a24", midAt: 32, b: "#1c4535", angle: 135 }
    },
    legend: {
      title: "The Last-Minute Legend",
      text: "It's the 24th, you're out in the traffic, and somehow, every single time, it all comes together. Nobody knows how. Neither do you.",
      traits: ["Gift shopping on 24 December", "Calm in a crisis", "Arrives just as the food is served"],
      theme: { a: "#6d1a2c", mid: "#2a1620", midAt: 58, b: "#173a2d", angle: 172 }
    }
  }

};


/* ==========================================================================
   A built-in sample card, used by the "See what they'll see" button.
   Opens at card.html#sample
   ========================================================================== */

window.PADIMI.sampleCard = {
  id: "sample",
  cat: "best-friend",
  to: "Chioma",
  from: "Tola",
  path: "full",
  answers: [
    "know when I'm not okay",
    "danced in the car and forgot where we were going",
    "showed up at my door without being asked",
    "that I'd choose you every time",
    "finally get the peace you deserve"
  ],
  message: "Chioma, this year was loud and long and you were the one steady thing. Thank you for every call, every plate of food you saved me and every time you told me the truth kindly. I love you. Let's make next year ridiculous.",
  photo: ""
};
