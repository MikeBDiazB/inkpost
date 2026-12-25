const password = "blogspot";

const authors = [
  { name: "Lena Park", email: "lena@example.com" },
  { name: "Tomás Rey", email: "tomas@example.com" },
  { name: "Noor Haddad", email: "noor@example.com" },
];

const posts = [
  {
    author: 0,
    title: "A corner shop knows things a spreadsheet does not",
    category: "Business",
    image: "shop.webp",
    hoursAgo: 2,
    description: `The shop at the end of my street has no website and no loyalty app. It does have a notebook under the counter with the things people asked for and could not find.

Every Monday the owner reads the list and orders the three that came up most. That notebook is market research, customer service and stock planning in one place, and it costs less than a coffee.

Before paying for a tool that tells you what customers want, try writing down what they already told you.`,
  },
  {
    author: 1,
    title: "What a field teaches you about waiting",
    category: "Agriculture",
    image: "fields.webp",
    hoursAgo: 9,
    description: `My grandfather checked his field every morning, even in the weeks when there was nothing to do. I used to think it was habit.

It was attention. He knew which corner held water and which row woke up late, because he had looked at them a thousand times without touching anything.

Most of the work in growing something is noticing. The digging is the short part.`,
  },
  {
    author: 2,
    title: "Paint the bad version first",
    category: "Art",
    image: "paint.webp",
    hoursAgo: 27,
    description: `An empty canvas is quiet and a little rude. The quickest way to stop being afraid of it is to ruin it.

I start with the worst version I can think of: wrong colours, wrong sizes, ten minutes at most. After that the canvas is no longer perfect, so there is nothing left to protect.

The second layer is where the painting begins.`,
  },
  {
    author: 0,
    title: "Reading ten pages a day is a boring plan that works",
    category: "Education",
    image: "books.webp",
    hoursAgo: 52,
    description: `Ten pages take about fifteen minutes. It never feels like progress, which is why most people swap it for something more exciting and then stop.

Keep it dull. Same chair, same time, same number of pages. By the end of the year you have read a shelf, and you did it without a single heroic weekend.`,
  },
  {
    author: 1,
    title: "In defence of watching the credits",
    category: "Entertainment",
    image: "cinema.webp",
    hoursAgo: 75,
    description: `The lights come up and half the room is already looking for a coat. I stay for the names.

Somebody recorded the sound of that door. Somebody drove the van with the lamps in it. Three minutes of scrolling text is a small price for remembering that films are made by hundreds of people, most of whom you will never see.`,
  },
  {
    author: 2,
    title: "Compound interest is just patience with a formula",
    category: "Investment",
    image: "growth.webp",
    hoursAgo: 120,
    description: `The first years look like nothing is happening. The line on the chart is almost flat, and that is the part where people give up.

The formula does not reward cleverness. It rewards leaving things alone for long enough, which is harder than it sounds and free to try.

This is a note about patience, not financial advice.`,
  },
  {
    author: 0,
    title: "The best umbrella is the one by the door",
    category: "Weather",
    image: "rain.webp",
    hoursAgo: 190,
    description: `I own a very good umbrella. It is light, it never turns inside out and it lives in a cupboard on the third floor.

I also own a cheap one that hangs next to the front door. Guess which one has kept me dry.

Put the useful thing where you need it and it will beat the perfect thing you have to go and find.`,
  },
  {
    author: 1,
    title: "How I plan a day with one sticky note",
    category: "Uncategorized",
    image: "desk.webp",
    hoursAgo: 260,
    description: `One note, three lines. If a task does not fit, it waits until tomorrow.

The size of the paper does the hard part, because it makes me choose before the day begins. When the third line is crossed out I am done, even if it is four in the afternoon.`,
  },
];

module.exports = { authors, posts, password };
