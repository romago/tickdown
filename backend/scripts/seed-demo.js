// Creates (or resets) a demo account with sample folders and notes, for screenshots and the public demo.
// Usage: MONGODB_URI=... DEMO_EMAIL=... DEMO_PASSWORD=... npm run seed:demo
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Folder from '../src/models/Folder.js';
import Note from '../src/models/Note.js';

dotenv.config();

const email = process.env.DEMO_EMAIL || 'demo@tickdown.app';
const password = process.env.DEMO_PASSWORD;
if (!password) {
  console.error('Set DEMO_PASSWORD (at least 6 characters).');
  process.exit(1);
}

const tasks = (items) =>
  `<ul data-type="taskList">${items
    .map(([done, text]) => `<li data-type="taskItem" data-checked="${done}"><p>${text}</p></li>`)
    .join('')}</ul>`;

const list = (items) => `<ul>${items.map((text) => `<li><p>${text}</p></li>`).join('')}</ul>`;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const folders = [
  { name: 'Work', color: '#A8FF3E' },
  { name: 'Home', color: '#FFD60A' },
  { name: 'Travel', color: '#FF9F0A' },
  { name: 'Recipes', color: '#FF6961' },
  { name: 'Ideas', color: '#5AC8FA' },
  { name: 'Reading', color: '#BF5AF2' },
  { name: 'Fitness', color: '#30D158' },
  { name: 'Car', color: '#0A84FF' },
];

// `age` is how long ago the note was last edited, so the list looks like one in daily use.
const notes = [
  {
    folder: 'Work', pinned: true, age: 4 * MINUTE, title: 'Website launch checklist', tags: ['launch'],
    content: `<p>The new marketing site goes live on <mark>Friday at 10 am</mark>. Stay on call until noon.</p><h3>Before launch</h3>${tasks([
      [false, 'Check every form and thank-you page'],
      [false, 'Get final sign-off on the pricing page'],
      [true, 'Set up 301 redirects from the old URLs'],
      [true, 'Run Lighthouse on the key pages'],
      [true, 'Back up the old site'],
    ])}<h3>Launch day</h3>${tasks([
      [false, 'Point DNS to the new server'],
      [false, 'Submit the sitemap in Search Console'],
      [false, 'Watch the error log for an hour'],
    ])}<blockquote><p>Keep the old server running for two more weeks, just in case.</p></blockquote><pre><code>dig +short example.com
curl -I https://example.com/pricing</code></pre>`,
  },
  {
    folder: 'Home', pinned: true, age: 38 * MINUTE, title: 'Groceries', tags: [],
    content: tasks([
      [false, 'Coffee beans'],
      [false, 'Avocados'],
      [false, 'Greek yogurt'],
      [false, 'Salmon for Thursday'],
      [true, 'Bread'],
      [true, 'Eggs'],
      [true, 'Olive oil'],
    ]),
  },
  {
    folder: 'Travel', pinned: true, age: 3 * HOUR, title: 'Portugal trip', tags: ['vacation'],
    content: `<p>Lisbon for four nights, then the train to Porto.</p>${tasks([
      [false, 'Book the Sintra day trip'],
      [false, 'Download offline maps'],
      [true, 'Flights'],
      [true, 'Hotel in Alfama'],
    ])}<h3>Places to eat</h3>${list(['Time Out Market', 'The custard tarts in <strong>Belém</strong>'])}`,
  },
  {
    folder: 'Work', age: 1 * HOUR, title: 'Client call notes', tags: ['client'],
    content: `<h3>What they need</h3><p>The <mark>pricing page</mark> rebuilt before the spring campaign, then a speed pass on the blog.</p>${list(['Send a quote by Wednesday', 'Ask for Figma access'])}`,
  },
  {
    folder: 'Work', age: 5 * HOUR, title: 'Monday standup', tags: [],
    content: tasks([
      [false, 'Demo the new search filters'],
      [false, 'Agree on the release date'],
      [true, 'Share the test results'],
    ]),
  },
  {
    folder: 'Recipes', age: 9 * HOUR, title: 'Weeknight ramen', tags: ['dinner'],
    content: `<p>Ready in 25 minutes, serves two.</p>${list(['Chicken stock, 4 cups', 'Miso paste, 2 tablespoons', 'Noodles, soft eggs, scallions'])}<p>Stir the miso in <strong>off the heat</strong>.</p>`,
  },
  {
    folder: 'Home', age: 1 * DAY, title: 'Weekend', tags: [],
    content: tasks([
      [false, 'Fix the garden hose'],
      [true, 'Call mom'],
      [true, 'Return library books'],
    ]),
  },
  {
    folder: 'Ideas', age: 2 * DAY, title: 'App ideas', tags: ['side project'],
    content: `<p>Things worth building one day:</p>${list(['A <strong>speed checker</strong> that explains Lighthouse in plain words', 'Shared shopping lists with live sync'])}`,
  },
  {
    folder: 'Work', age: 3 * DAY, title: 'Handy Docker commands', tags: ['dev'],
    content: '<p>The ones I always look up:</p><pre><code>docker compose up -d --build\ndocker compose logs -f backend\ndocker system prune</code></pre>',
  },
  {
    folder: 'Home', age: 4 * DAY, title: 'Living room paint', tags: [],
    content: `<p>Two coats, about 2 gallons.</p>${tasks([
      [false, 'Pick up samples'],
      [false, 'Tape and drop cloths'],
      [true, 'Measure the walls'],
    ])}`,
  },
  {
    folder: 'Reading', age: 6 * DAY, title: 'Books to read', tags: [],
    content: tasks([
      [false, 'Thinking in Systems'],
      [false, 'The Design of Everyday Things'],
      [true, 'Project Hail Mary'],
    ]),
  },
  {
    folder: 'Recipes', age: 8 * DAY, title: 'Banana bread', tags: ['baking'],
    content: `<p>350°F for 55 minutes. Check with a toothpick.</p>${list(['3 ripe bananas', '1½ cups of flour', '⅓ cup of melted butter'])}`,
  },
  {
    folder: 'Travel', age: 11 * DAY, title: 'Packing list', tags: [],
    content: tasks([
      [false, 'Passport'],
      [false, 'Power adapter'],
      [false, 'Rain jacket'],
      [false, 'Headphones'],
    ]),
  },
  {
    folder: 'Car', age: 15 * DAY, title: 'Car service', tags: [],
    content: `<p>Oil change every 7,500 miles.</p>${tasks([
      [false, 'Rotate the tires'],
      [true, 'Replace the cabin filter'],
    ])}`,
  },
  {
    folder: 'Work', age: 19 * DAY, title: 'Interview questions', tags: ['hiring'],
    content: `<p>Start with the work, not the resume.</p>${list(['What did you ship last month?', 'What would you do differently?'])}`,
  },
  {
    folder: 'Fitness', age: 21 * DAY, title: '10K training plan', tags: [],
    content: `<p>Three runs a week for eight weeks.</p>${tasks([
      [false, 'Week 3: 4 miles, easy pace'],
      [true, 'Week 2: 3 miles'],
      [true, 'Week 1: 2 miles'],
    ])}`,
  },
  {
    folder: 'Reading', age: 22 * DAY, title: 'Quotes', tags: [],
    content: '<blockquote><p>Simple things should be simple, complex things should be possible.</p></blockquote><p>Alan Kay</p>',
  },
  {
    folder: 'Ideas', age: 24 * DAY, title: 'Gift ideas', tags: [],
    content: tasks([
      [false, 'Pour-over kettle'],
      [false, 'Concert tickets'],
      [true, 'Photo book'],
    ]),
  },
];

await mongoose.connect(process.env.MONGODB_URI);

const old = await User.findOne({ email });
if (old) {
  await Note.deleteMany({ userId: old._id });
  await Folder.deleteMany({ userId: old._id });
  await old.deleteOne();
}

const user = await User.create({ name: 'Demo', email, password });
const folderIds = {};
for (const f of folders) {
  folderIds[f.name] = (await Folder.create({ ...f, userId: user._id }))._id;
}
for (const n of notes) {
  const editedAt = new Date(Date.now() - n.age);
  const note = new Note({
    userId: user._id,
    folderId: folderIds[n.folder],
    title: n.title,
    // Like a real note, the first line is the title; the editor derives the title from it.
    content: `<h2>${n.title}</h2>${n.content}`,
    tags: n.tags,
    isPinned: Boolean(n.pinned),
    createdAt: editedAt,
    updatedAt: editedAt,
  });
  await note.save({ timestamps: false });
}

console.log(`Demo account ready: ${email} with ${folders.length} folders and ${notes.length} notes.`);
await mongoose.disconnect();
