import IntegerUtils from 'Utils/integerUtils';
import Gen from 'Utils/gen';

class Experiment {
	checkAssertion(condition, error) {
		if (!condition) {
			throw new Error(error);
		}
	}

	constructor(experimentName, bucketName, bucketWeight) {
		this.checkAssertion(
			bucketName.length === bucketWeight.length,
			'buckets size should match',
		);
		this.experimentName = experimentName;
		this.bucketName = bucketName;
		this.bucketWeight = bucketWeight;
	}

	getCookieHashValueForExperiment(cookieHash, experimentName) {
		let cookieHashForExperiment = 0;
		const experimentHash = Gen.hashCode(experimentName);

		for (let i = 0, j = 0; i < 32; ++i) {
			if (IntegerUtils.isBitSet(experimentHash, i)) {
				if (IntegerUtils.isBitSet(cookieHash, i)) {
					cookieHashForExperiment |= 1 << j;
				}
				j += 1;
			}
		}
		cookieHashForExperiment += 1;

		return cookieHashForExperiment;
	}

	range(bitCount) {
		return 1 << bitCount;
	}

	bucketCount() {
		return this.bucketName.length;
	}

	resolveBucketIndex(cookieValueForExperiment, cookieValueRange) {
		let index = -1;
		const len = this.bucketName.length;
		let sumBucketweight = 0;
		let cumBucketweight = 0;
		for (let i = 0; i < len; ++i) {
			sumBucketweight += this.bucketWeight[i];
		}

		for (let i = 0; i < len; ++i) {
			cumBucketweight += this.bucketWeight[i];
			if (
				cumBucketweight * cookieValueRange >=
				cookieValueForExperiment * sumBucketweight
			) {
				index = i;
				break;
			}
		}

		return index;
	}

	getBucket(uniqueId) {
		let bucket = this.bucketName[0];
		if (uniqueId !== null) {
			const cookieString = uniqueId.getBase64EncodedValue();
			const cookieHash = Gen.hashCode(cookieString);
			const numberOfSetBits = IntegerUtils.numberOfSetBits(
				Gen.hashCode(this.experimentName),
			);
			const cookieValueRange = this.range(numberOfSetBits);

			const cookieValueForExperiment = this.getCookieHashValueForExperiment(
				cookieHash,
				this.experimentName,
			);

			const bucketIndex = this.resolveBucketIndex(
				cookieValueForExperiment,
				cookieValueRange,
			);

			if (bucketIndex < 0 || bucketIndex >= this.bucketCount()) {
				const fallbackBucketIndex =
					this.bucketCount() - 1 > 0 ? this.bucketCount() - 1 : 0;
				bucket = this.bucketName[fallbackBucketIndex];

				// Raven.captureMessage(`Experiment ${this.experimentName} : This unique id does not belong to any bucket. Bug. UniqueId : ${uniqueId}`);
			} else {
				bucket = this.bucketName[bucketIndex];
			}
		}
		return bucket;
	}
}

export default Experiment;
