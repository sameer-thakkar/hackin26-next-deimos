import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';

import LSpan from '../localizedTags/localizedSpan';
import Conditional from '../conditional';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { GreenTickSvg, LogoSvg } from 'Assets/svg/productPage';

const Wrapper = styled.div`
	margin-top: 2.4em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: 0.8em;
`;

const Header = styled.div`
	padding: 1.6em 1.6em 1em 1.6em;
	display: flex;
	justify-content: flex-start;
	align-items: center;
	svg {
		height: 1.3em;
		width: 2.4em;
		margin: 0;
	}
`;

const Title = styled.div`
	.why-headout-title {
		font-size: 1.8em;
		color: ${colors.GREY['44']};
		font-family: ${fonts.HALYARD_DISPLAY};
		font-weight: 500;
		line-height: 1.3em;
		margin-left: 0.5em;
	}
`;

const ContentWrapper = styled.div`
	border-top: 1px solid ${colors.GREY.E2};
	padding: 1.6em;
`;

const RowWrapper = styled.div`
	display: flex;
	align-items: flex-start;
	svg {
		margin-top: 1.3em;
		width: 1.4em;
		height: 1.4em;
	}
	:last-child > div {
		margin-bottom: 0;
	}
`;

const Content = styled.div`
	flex: 1;
	margin: 0em 1.4em 1em 1.4em;

	.pitch-content-heading {
		font-size: 1.4em;
		color: ${colors.GREY['66']};
		font-family: ${fonts.HALYARD_TEXT};
		line-height: 1.5em;
	}
`;

const HeadoutPitch = ({ showHeadoutPitch }) => (
	<Conditional if={showHeadoutPitch}>
		<Wrapper>
			<Header>
				<LogoSvg className='logo' />
				<Title>
					<LSpan className='why-headout-title'>
						{strings.GMHS_WHY_HEADOUT}
					</LSpan>
				</Title>
			</Header>
			<ContentWrapper>
				{[
					strings.PPHP_PITCH_1,
					strings.PPHP_PITCH_2,
					strings.PPHP_PITCH_3,
					strings.PPHP_PITCH_4,
					strings.CMN_LIVE_CHAT,
				].map((content, i) => (
					<RowWrapper key={i}>
						<GreenTickSvg className='green-tick' />
						<Content>
							<LSpan className='pitch-content-heading'>
								{content}
							</LSpan>
						</Content>
					</RowWrapper>
				))}
			</ContentWrapper>
		</Wrapper>
	</Conditional>
);

HeadoutPitch.propTypes = {
	showHeadoutPitch: PropTypes.bool.isRequired,
};

const mapStateToProps = state => ({
	showHeadoutPitch: getDomainConfig(state, ['showHeadoutPitch']),
});

export default withRouter(connect(mapStateToProps, null)(HeadoutPitch));
