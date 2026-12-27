# Long Wait Fund

A donation app that sends gifts to the rescue pets likely to wait longest for a home. Built for the PetFinder.my AI Fur Good hackathon.

**Live app:** https://rrrr08.github.io/long-wait-fund/

Every pet has its own link, for example [Hitam](https://rrrr08.github.io/long-wait-fund/#pet=demo10), that can go on a listing or in a group chat. A donor can help that pet first; the rest of the gift follows the queue.

- `docs/` is the whole app: plain HTML, CSS and JavaScript, with the model as data. Open `docs/index.html` or host the folder anywhere.
- `notebook/` trains and tests the model and writes `model.json` and `results.json`.
- `test/` checks the donation split and that the app's model matches the notebook.

Run the tests with Node 20 or later: `node --test test/core.test.js`

Payments, sponsors and animals are simulated. The app does not contact PetFinder.my.
The model was trained on the competition data, which has its own terms. The code is under the MIT licence.

**Walkthrough video (narrated, 93 seconds):** https://youtu.be/Jh5TK936m6g

![Choosing a gift](images/1_give.png)
