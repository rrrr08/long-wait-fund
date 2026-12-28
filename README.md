# Long Wait Fund

A donation app that sends gifts to the rescue pets likely to wait longest for a home. Built for the PetFinder.my AI Fur Good hackathon.

**Live app:** https://rrrr08.github.io/long-wait-fund/

Every pet has its own link, for example [Hitam](https://rrrr08.github.io/long-wait-fund/#pet=demo10), that can go on a listing or in a group chat. A donor can help that pet first; the rest of the gift follows the queue.

- `docs/` is the whole app: plain HTML, CSS and JavaScript, with the model as data. Open `docs/index.html` or host the folder anywhere.
- `notebook/` trains and tests the model and writes `model.json` and `results.json`.
- `tools/update-model.js` puts a retrained model into the app.
- `test/` checks the donation split and that the app's model matches the notebook.

Run the tests with Node 20 or later: `node --test test/core.test.js`

Payments, sponsors and animals are simulated. The app does not contact PetFinder.my.
The model was trained on the PetFinder.my Adoption Prediction data, provided by PetFinder.my, which has its own terms. No listings or photos from it are in this repository. The code is under the MIT licence.

## Retrain on fresh data

No GPU, paid service or large base model is needed. The model is a small set of LightGBM trees.

1. Run `notebook/long-wait-fund.ipynb` on a newer export with the same column names as the PetFinder.my Adoption Prediction `train.csv`. Set `ROOT` in the first code cell to a folder with `train/train.csv`, `BreedLabels.csv` and `StateLabels.csv`. The sentiment files are optional; they are used for one comparison only.
2. Read the notebook's checks (unseen rescuers, calibration and the donation replay) before going further. If they are worse than today's, keep the old model.
3. Save `model.json`, `reference.json` and `results.json` in one folder and run `node tools/update-model.js <folder>`. It stops without changing anything if the app and the notebook disagree.
4. Run the tests and publish `docs/`.

**Walkthrough video (narrated, 2 minutes):** https://youtu.be/-g20uYWh3jg

![Choosing a gift](images/1_give.png)
