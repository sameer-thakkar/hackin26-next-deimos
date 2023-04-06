/**
 *
 * @param N (integer)
 * @param items (Immutable list of numbers)
 * @returns {{beginIndex: number, maxCount: number}}
 */
export const getMaxSubarrayIncreasingByN = (N: any, items: number[]) => {
	let beginIndex = 0;
	let maxCount = 1;
	let count = 1;

	items.slice(1).forEach((item, index) => {
		if (item - items?.[index] === N) {
			count++;
		} else {
			count = 1;
		}
		if (count > maxCount) {
			beginIndex = index - count + 2;
			maxCount = count;
		}
	});
	return {
		beginIndex,
		maxCount,
	};
};

export const arrayMedian = (arr: Array<any>) => {
	const half = Math.floor(arr.length / 2);
	arr.sort((a, b) => a - b);

	if (arr.length % 2) return arr[half];
	return (arr[half - 1] + arr[half]) / 2.0;
};
