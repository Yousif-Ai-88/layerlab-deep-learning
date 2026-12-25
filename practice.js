/* Each entry holds a prompt, options, the correct zero-based index, and the explanation. */
const Questions = {
 vgg: [
  ['How many layers with learnable weights give VGG16 its name?',['13','16','21'],1,'Count 13 convolutions and 3 fully connected layers. Max pooling and ReLU add no weights.'],
  ['A 3 × 3 convolution receives 64 channels and produces 128. How many parameters include the biases?',['73,856','73,728','1,280'],0,'Each of 128 filters has 3 × 3 × 64 weights and one bias. (576 + 1) × 128 = 73,856.'],
  ['What goes into the first fully connected layer after Block 5?',['512 values','4,096 values','25,088 values'],2,'Five pools reduce 224 to 7. Flattening 7 × 7 × 512 produces 25,088 values.']
 ],
 cnn: [
  ['A 5 × 5 image has a 3 × 3 filter, stride 2 and padding 1. What is the output size?',['2 × 2','3 × 3','5 × 5'],1,'The side length is floor((5 + 2 − 3) / 2) + 1 = 3.'],
  ['The weighted sum is −4 and the bias is +1. What comes out after ReLU?',['−3','1','0'],2,'First add the bias. ReLU then gives max(0, −3) = 0.'],
  ['What does a 3 × 3 identity filter return with zero bias and no activation?',['The center pixel','The sum of all pixels','The largest pixel'],0,'The center weight is 1. Every other weight is 0.']
 ],
 lstm: [
  ['Which term carries old memory into the new cell state?',['i × g','f × c previous','o × tanh(c)'],1,'The forget gate scales the previous cell state. The input gate controls the new content.'],
  ['With f = 0.5, previous c = 2, i = 0.4 and g = −0.5, what is the new c?',['0.8','1.2','0.5'],0,'0.5 × 2 + 0.4 × (−0.5) = 0.8. The candidate can subtract from memory.'],
  ['How do you calculate the new hidden state h?',['o × c','tanh(o × c)','o × tanh(c)'],2,'Apply tanh to the cell state first. Multiply that result by the output gate.']
 ],
 gd: [
  ['If w = 2, the gradient is 3 and the learning rate is 0.1, what is the updated w?',['2.3','1.7','0.3'],1,'Subtract the scaled gradient. 2 − 0.1 × 3 = 1.7.'],
  ['The gradient of the loss with respect to b is negative. With a positive learning rate, what happens to b?',['It increases','It decreases','It stays fixed'],0,'Subtracting a negative number increases the bias.'],
  ['Predictions are 2 and 6. Targets are 1 and 4. What is the mean squared error?',['1.5','5','2.5'],2,'The squared errors are 1 and 4. Their mean is 5 / 2 = 2.5.']
 ],
 metrics: [
  ['The model predicts positive for an actual negative. Which cell increases?',['False negative','True negative','False positive'],2,'The prediction is positive, but it is wrong. That makes it a false positive.'],
  ['There are 9 true positives, 3 false positives and 1 false negative. What is precision?',['75%','90%','69.2%'],0,'Precision uses predicted positives. 9 / (9 + 3) = 0.75.'],
  ['A model predicts negative for every sample. Actual positives exist. What is recall?',['Undefined','0%','100%'],1,'Every actual positive was missed. Recall is 0 / (0 + FN) = 0. Precision has a zero denominator in this example.']
 ]
};
if(typeof module!=='undefined' && module.exports) module.exports=Questions;
