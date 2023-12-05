import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { GreenTickSvg } from 'Assets/svg/productPage';

import { getDomainConfig } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const Wrapper = styled.div<{ $isRedesigned?: boolean }>`
	margin-top: 2.4em;
	border: 1px solid ${colors.GREY.E2};
	border-radius: ${({ $isRedesigned }) => ($isRedesigned ? '1.6' : '0.8')}rem;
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
		font-family: ${fonts.HALYARD.DISPLAY};
		font-weight: 500;
		line-height: 1.3em;
	}
`;

const ContentWrapper = styled.div`
	border-top: 1px solid ${colors.GREY.E2};
	padding: 1.6em;
`;

const RowWrapper = styled.div<{ $isRedesigned?: boolean }>`
	display: flex;
	align-items: flex-start;

	svg {
		margin-top: ${({ $isRedesigned }) =>
			$isRedesigned ? '0.5' : '1.3'}rem;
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
		font-family: ${fonts.HALYARD.TEXT};
		line-height: 1.5em;
	}
`;

type HeadoutPitchProps = {
	showHeadoutPitch?: boolean;
	isRedesignedExperiment?: boolean;
	isSwitchedToOriginalLang?: boolean;
};

const HeadoutPitch = ({
	showHeadoutPitch,
	isRedesignedExperiment,
}: HeadoutPitchProps) => (
	<Conditional if={showHeadoutPitch}>
		<Wrapper
			data-qa-marker='headout-pitch'
			$isRedesigned={isRedesignedExperiment}
		>
			<Header>
				<Title>
					<LH2 className='why-headout-title'>
						{strings.GMHS_WHY_HEADOUT}
					</LH2>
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
					<RowWrapper key={i} $isRedesigned={isRedesignedExperiment}>
						<GreenTickSvg
							className='green-tick'
							aria-hidden='true'
						/>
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

const mapStateToProps = (state: any, ownProps: any) => ({
	showHeadoutPitch: getDomainConfig(state)?.['showHeadoutPitch'],
	isRedesignedExperiment: ownProps.isRedesignedExperiment,
	isSwitchedToOriginalLang: ownProps.isSwitchedToOriginalLang,
});

export default withRouter(connect(mapStateToProps, null)(HeadoutPitch));
