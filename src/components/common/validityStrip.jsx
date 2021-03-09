import colors from 'Static/typography/colors';
import styled from 'styled-components';
import fonts from 'Static/typography/fonts';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { ValidityInfoIcon } from 'Assets/svg/productPage';

const StyledValidityStrip = styled.div`
	width: 100%;
	display: grid;
	grid-template-columns: auto auto;
	justify-content: left;
	align-items: center;
	grid-column-gap: 0.8rem;
	svg {
		height: 1.6rem;
		width: 1.6rem;
		path {
			stroke: ${colors.GREY['22']};
		}
	}
	span {
		font-family: ${fonts.AVENIR};
		font-style: normal;
		font-weight: normal;
		font-size: 1.2rem;
		line-height: 1.92rem;
		color: ${colors.GREY['66']};
	}
	${({ isSelectScreen }) =>
		!isSelectScreen
			? `
    background:  ${colors.FADED_PALE};
		padding: 1.2em 1.2em 0.8em;
		border-radius: 0 0 .4em .4em;
		span {
			color: ${colors.PEACHY_ORANGE};
		}
		svg {
			path {
				stroke: ${colors.PEACHY_ORANGE}
			}
		}

  `
			: `
			margin-top: .6rem;
			margin-bottom: .2rem;
			`};

	@media (max-width: 768px) {
		align-items: flex-start;
		margin-top: 0;
		grid-column-gap: 0.4rem;
		span {
			font-size: 1.1rem;
			line-height: 1.4rem;
		}
		svg {
			margin-top: 0.3rem;
			height: 1.2rem;
			width: 1.2rem;
		}
	}
`;

const ValidityStrip = ({ validity, isSelectScreen }) => {
	return (
		<StyledValidityStrip isSelectScreen={isSelectScreen}>
			<ValidityInfoIcon />
			<LSpan className='block'>{validity}</LSpan>
		</StyledValidityStrip>
	);
};

export default ValidityStrip;
