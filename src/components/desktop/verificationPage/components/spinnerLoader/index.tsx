import Lottie from 'react-lottie';

import { loaderWrapperStyles } from 'Components/desktop/verificationPage/styles';

import LoaderLottie from 'Assets/lottie/loader.json';

type SpinnerLoaderProps = {
	isVisible?: boolean;
};

export const SpinnerLoader = ({ isVisible = true }: SpinnerLoaderProps) => {
	if (!isVisible) return null;

	return (
		<div className={loaderWrapperStyles}>
			<Lottie
				options={{
					animationData: LoaderLottie,
					loop: true,
					autoplay: true,
					rendererSettings: {
						preserveAspectRatio: 'xMidYMid meet',
					},
				}}
				height={64}
				width={64}
			/>
		</div>
	);
};
