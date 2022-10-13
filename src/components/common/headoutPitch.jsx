import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import LSpan from './localizedTags/localizedSpan';
import Conditional from './conditional';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';
import { GreenTickSvg, LogoSvg } from 'Assets/svg/productPage';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const HeadoutPitchWrapper = styled.div`
	margin-top: 2em;
	border: 1px solid ${colors.GREY_DS.G6};
	border-radius: 0.4em;

	.pitch-header {
		padding: 1.6em 1.6em 1em 1.6em;
		display: flex;
		justify-content: flex-start;
		align-items: center;

		svg {
			height: 1.3em;
			width: 2.4em;
			margin: 0;
		}

		.pitch-title {
			span {
				font-size: 1.6em;
				color: ${colors.GREY_DS.G2};
				font-family: ${fonts.HALYARD.DISPLAY};
				font-weight: 600;
				line-height: 1.3em;
				margin-left: 0.5em;
			}
		}
	}

	.pitch-content-wrapper {
		border-top: 1px dashed ${colors.GREY_DS.G6};
		padding: 1.6em;

		.pitch-row-wrapper {
			display: flex;
			align-items: flex-start;

			svg {
				margin-top: 1.3em;
				width: 1.4em;
				height: 1.4em;
			}

			.pitch-content {
				flex: 1;
				margin: 1em 1.3em;

				.pitch-content-heading {
					font-size: 1.5em;
					color: ${colors.GREY_DS.G2};
					font-family: ${fonts.HALYARD.TEXT};
					font-weight: normal;
					line-height: 1.5em;
				}

				.pitch-content-text {
					font-size: 1.3em;
				}
			}
		}
	}
`;

const HeadoutPitch = ({ showHeadoutPitch }) => (
	<Conditional if={showHeadoutPitch}>
		<HeadoutPitchWrapper>
			<div className='pitch-header'>
				<LogoSvg className='logo' />
				<div className='pitch-title'>
					<LSpan>{strings.GMHS_WHY_HEADOUT}</LSpan>
				</div>
			</div>
			<div className='pitch-content-wrapper'>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_1}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_2}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_3}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.PPHP_PITCH_4}
							</LSpan>
						</div>
					</div>
				</div>
				<div className='pitch-row-wrapper'>
					<GreenTickSvg className='green-tick' />
					<div className='pitch-content'>
						<div>
							<LSpan className='pitch-content-heading'>
								{strings.CMN_LIVE_CHAT}
							</LSpan>
						</div>
					</div>
				</div>
			</div>
		</HeadoutPitchWrapper>
	</Conditional>
);

HeadoutPitch.propTypes = {
	showHeadoutPitch: PropTypes.bool,
};

const mapStateToProps = state => ({
	showHeadoutPitch: getDomainConfig(state)?.['showHeadoutPitch'],
});

export default withRouter(connect(mapStateToProps, null)(HeadoutPitch));
