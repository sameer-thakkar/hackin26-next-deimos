import styled from 'styled-components';

import colors from 'Static/typography/colors';

const PlayButtonContainer = styled.div`
	width: 3.6rem;
	height: 3.6rem;
	padding: 0.8rem 0.7rem 0.8rem 0.9rem;
	border-radius: 50%;
	background-color: ${colors.WHITE};
	display: flex;
	justify-content: center;
	align-items: center;
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	z-index: 1;
	cursor: pointer;

	@media (min-width: 768px) {
		width: 5.2rem;
		height: 5.2rem;

		svg {
			width: 2.4rem;
			height: 2.4rem;
		}
	}
`;

type Props = {
	onClick: () => void;
};

const PlayButton = ({ onClick }: Props) => {
	return (
		<PlayButtonContainer onClick={onClick}>
			<svg
				xmlns='http://www.w3.org/2000/svg'
				width='20'
				height='20'
				fill='none'
				viewBox='0 0 20 20'
			>
				<path
					fill='#444'
					fillRule='evenodd'
					d='M3.75 4.71a1.563 1.563 0 012.316-1.368l9.616 5.289c1.08.593 1.08 2.144 0 2.738l-9.615 5.29a1.563 1.563 0 01-2.316-1.37L3.75 4.711z'
					clipRule='evenodd'
				></path>
			</svg>
		</PlayButtonContainer>
	);
};

export default PlayButton;
