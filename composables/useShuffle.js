export default function () {
  const shuffleArray = (array) => {
    // Create a copy of the original array to be randomized
    let shuffle = [...array];

    // Defining function returning random value from i to N
    const getRandomValue = (i, N) => Math.floor(Math.random() * (N - i) + i);

    // Shuffle a pair of two elements at random position j
    shuffle.forEach(
      (elem, i, arr, j = getRandomValue(i, arr.length)) =>
        ([arr[i], arr[j]] = [arr[j], arr[i]])
    );

    return shuffle;
  };

  return { shuffleArray };
}
