import { css } from '@headout/pixie/css';

import { TextPlaceholder } from '../../common/textPlaceholder';

const container = css({
	display: 'flex',
	gap: 'space.32',
	marginTop: 'space.12',
});

const TextShimmer = () => {
	return (
		<div className={container}>
			{Array.from({ length: 5 }).map((_, index) => (
				<TextPlaceholder key={index} width={112} height={20} />
			))}
		</div>
	);
};

export default TextShimmer;
