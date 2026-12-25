# LayerLab · Deep Learning Visualizer

Explore five deep learning concepts in a browser. Pick a layer, move a filter, or edit a sequence to see the numbers that go into each calculation.

![VGG16 from the input image through five convolution blocks, three dense layers and the class output](architecture.svg)

## Run it

Download the source archive, extract it, and open **index.html** in a modern browser. The file includes the styles, scripts and diagrams. It also works offline. No package installation, GPU, API key, or account is needed. On a phone, a hosted copy in Safari or Chrome is more reliable than a file preview.

If your browser restricts local files, run `python3 -m http.server 8000 --bind 127.0.0.1` in the project directory and open [the local page](http://127.0.0.1:8000/).

## Take a five-minute tour

| Experiment | What to change | What to look for |
| --- | --- | --- |
| VGG16 | Select Block 2 and inspect Conv 2.1 | A filter reads 64 channels. With 128 filters the layer has 73,856 parameters. |
| Convolution | Choose Identity, stride 1 and padding 1 | With zero bias the output equals the 5 × 5 input. |
| LSTM | Select Day 3, then change Day 2 | Both the old cell state and the old hidden state affect the next day. |
| Gradient descent | Compare rates 0.03 and 0.08 at step 1 | A larger step can overshoot. Compare the two mean squared errors. |
| Confusion matrix | Move the threshold from 50% to 75% | Several positives disappear. Recall drops from 75% to 37.5%. |

**Practice** opens 15 questions with explanations. The first question comes from your current topic when available. **Study notes** exports the current numbers as text. **Reset** restores the current experiment. Practice progress and the theme can persist in local browser storage. All calculations run locally. The application includes no analytics or remote libraries.

Direct links to the five experiments use `#vgg`, `#cnn`, `#lstm`, `#gd`, and `#metrics`. See [Exercises](EXERCISES.md) for worked examples.

## What the diagrams mean

- VGG16 follows configuration D with 224 × 224 RGB input, ordinary biased convolutions and three fully connected layers. The map labels show shapes **after pooling**. The perspective art is schematic. There are no pretrained weights or actual image predictions. The output bars illustrate a distribution.
- Convolution is a single-channel, stride-aware cross-correlation, as used in common deep learning libraries. It supports zero padding, integer kernels, bias and optional ReLU.
- LSTM uses a scalar hidden state and a scalar cell state. Edit the example gate weights, biases, five inputs, and initial states. The chart shows the full sequence with one selected time step. It does not forecast future observations.
- Gradient descent fits a straight line using full-batch updates and mean squared error. It starts at zero and shows 60 updates on five illustrative samples.
- Binary classification uses actual classes in rows and predictions in columns, with positive first. The threshold comparison is inclusive. A metric with a zero denominator is undefined.

## Contributing

Node.js 20 or later is sufficient for development. No dependency installation is needed.

```sh
node build.mjs
node --test test.mjs
node build.mjs --check
```

Edit the source files and regenerate the offline page. The last command catches stale generated files.

| File | Purpose |
| --- | --- |
| `models.js` | Numerical operations and sample data |
| `diagram.js` | Interactive SVG network map |
| `app.js` | Controls, charts, calculations and note export |
| `styles.css` | Screen, phone, theme and print styles |
| `practice.js` | Question bank and answer explanations |
| `build.mjs` | Generates `index.html` and `architecture.svg` |
| `test.mjs` | Calculation checks, quiz integrity and build checks |

See [the contribution guide](CONTRIBUTING.md). This project is released under the [MIT license](LICENSE).

## References

- Simonyan and Zisserman, [Very Deep Convolutional Networks for Large-Scale Image Recognition](https://arxiv.org/abs/1409.1556), configuration D
- Torchvision, [VGG16](https://docs.pytorch.org/vision/stable/models/generated/torchvision.models.vgg16.html)
- PyTorch, [Conv2d](https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html) and [LSTM](https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html)
- Google Machine Learning Crash Course, [Gradient descent](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent)
- scikit-learn, [Confusion matrix](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html)
