# LayerLab exercises

Use Reset at the start of each exercise. Write a prediction first, then check the diagram and save the study notes.

## 1. Follow the channels

Select VGG16 and inspect Block 2. Why does Conv 2.1 have fewer parameters than Conv 2.2, even though they both output 128 channels?

<details><summary>Show solution</summary>

Block 1 ends with 64 channels. Conv 2.1 receives them, so its count is (3 × 3 × 64 + 1) × 128 = **73,856**. Conv 2.2 receives 128 channels from Conv 2.1, so it has (3 × 3 × 128 + 1) × 128 = **147,584** parameters. Max pooling contributes none. The block total is 221,440.

Change the number of classes to 10. The last layer loses 990 output units, each with 4,097 parameters. The total becomes 138,357,544 − 990 × 4,097 = **134,301,514**.

</details>

## 2. Move the kernel

Choose Convolution. Predict the first vertical-edge response. Then move to the next cell.

<details><summary>Show solution</summary>

The vertical-edge kernel subtracts the left column sum from the right column sum. At the first position the sums are 2 and 6. The output is **4**. Move one position right. The sums are now 3 and 15, giving **12**. With stride 2 and padding 1, the side length is floor((5 + 2 − 3) / 2) + 1 = **3**.

</details>

## 3. Ask what the LSTM remembers

At Day 1, which value makes the new cell state negative? What information enters Day 2?

<details><summary>Show solution</summary>

The previous states are both zero. The candidate is tanh(1.41 × 0 + 0.94 × 0.2 − 0.32) ≈ −0.13124. The input gate is about 0.72112. Their product is **c ≈ −0.09464**. The output gate is about 0.63460, so h = o × tanh(c) ≈ **−0.05988**. Day 2 uses both states and the new input 0.8.

</details>

## 4. Take an optimization step

In Gradient descent, start at step 0 with rate 0.03. Calculate the next weight and bias. Compare rate 0.08 at step 1.

<details><summary>Show solution</summary>

At zero, the weight gradient is −38.8 and the bias gradient is −10.8. The new weight is 0 − 0.03 × (−38.8) = **1.164**. The new bias is 0 − 0.03 × (−10.8) = **0.324**. The mean squared error drops from 34.6 to about **3.20925**. At 0.08 it falls only to about **27.65421**.

</details>

## 5. Test a classifier

Select Confusion matrix, then Enter counts. Set TP = 9, FN = 1, FP = 3, TN = 7. Compare precision and recall.

<details><summary>Show solution</summary>

Precision = 9 / (9 + 3) = **75%**. Recall = 9 / (9 + 1) = **90%**. Accuracy = (9 + 7) / 20 = **80%**. F1 = 18 / (18 + 3 + 1) ≈ **81.82%**. Now set every count to zero and check that the display reports undefined metrics.

</details>
