import React, { Component } from 'react';
// @ts-expect-error TS(7016): Could not find a declaration file for module 'mapb... Remove this comment to see the full error message
import mapboxgl from 'mapbox-gl';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import { Chevron, CLOSE } from 'Assets/commonSvgs';

import Conditional from '../conditional';

import { Markdown } from './elements';
import StatusText from './statusText';

const StyledContainer = styled.div`
	a {
		text-decoration: none;
		color: #03829d;
	}
	a:visited {
		color: #03829d;
		text-decoration: none;
	}

	.map-container {
		max-width: 1400px;
		margin: 48px auto;
		position: relative;
	}

	.mapContainer {
		width: 100%;
		height: 600px;
	}

	#country-info {
		position: absolute;
		background-color: white;
		top: 0;
		left: 0;
		height: 500px;
		width: 400px;
		border: 1px solid #bdbcbc;
		border-radius: 16px;
		margin: 60px;
		z-index: 4;
		padding: 24px;
		display: block;
		font-family: Avenir;
		font-style: normal;
		font-weight: normal;
		font-size: 16px;
		line-height: 26px;
		color: #444444;
		overflow-x: scroll;
	}

	#country-info.hidden {
		display: none;
	}

	.country-info-close {
		height: 16px;
		width: 16px;
		position: absolute;
		top: 0;
		right: 0;
		margin: 24px;
	}

	.country-info-close > svg {
		height: 16px;
		width: 16px;
	}

	#country-name {
		margin: 0;
		margin-bottom: 16px;
		padding: 0;
		font-family: 'Graphik', sans-serif;
		font-style: normal;
		font-weight: 500;
		font-size: 24px;
		line-height: 26px;
		color: #444444;
	}

	#country-status {
		margin-bottom: 8px !important;
	}

	#country-status > div {
		background: none !important;
	}

	#country-status > div > div:first-child {
		width: 18px;
		height: 18px;
	}

	#country-status > div > div:last-child {
		max-width: 320px;
		font-size: 16px;
	}

	.circle {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		margin-right: 12px;
	}

	#country-page-link {
		font-family: 'Avenir', sans-serif;
		font-style: normal;
		font-weight: normal;
		font-size: 16px;
		line-height: 19px;
		color: #03829d;
		text-decoration: none;
		margin: 12px 0;
	}

	#country-govt,
	#country-visa {
		font-size: 16px !important;
		color: #03829d !important;
	}

	#status-text {
		display: flex;
		flex-direction: column;
	}

	#status-text > div {
		background: none !important;
	}

	#status-text > div > div:first-child {
		margin-right: 14px;
		width: 12px;
		height: 12px;
	}

	#status-text > div > div:last-child {
		font-size: 14px;
		line-height: 20px;
	}

	.mapboxgl-ctrl-attrib-inner {
		a {
			color: #444;

			&:visited {
				color: #444;
			}
		}
	}

	@media (max-width: 768px) {
		#country-info {
			top: 40%;
			left: 50%;
			transform: translate(-50%, -50%);
			width: 80vw;
			height: 60vh;
			border-radius: 16px;
			margin: 0;
		}

		#country-status > div > div:last-child {
			font-size: 14px !important;
			line-height: 24px !important;
		}
		#country-info > div,
		#country-page-link {
			font-size: 14px !important;
			line-height: 24px !important;
		}

		.mapboxgl-control-container {
			display: none !important;
		}

		#status-text > div {
			padding: 6px 0;
		}
	}
`;

const HighlightsWrapper = styled.div`
	margin-top: 32px;
	margin-bottom: 16px;
	display: grid;
	grid-template-columns: 204px 204px;
	grid-template-rows: auto;
	row-gap: 40px;
	grid-area: highlights;
	@media screen and (max-width: 500px) {
		row-gap: 32px;
		grid-template-columns: 1fr 1fr;
	}
`;

const commonCSS = css`
	margin-top: 32px;
	display: grid;
	grid-template-rows: repeat(2, max-content);
	row-gap: 12px;
	h3 {
		font-family: Graphik, Arial, 'San Fransisco', sans-serif;
		font-weight: 500;
		font-size: 16px;
		line-height: 24px;
		letter-spacing: 0.55%;
		color: #444;
	}
`;

const TravelRules = styled.div`
	${commonCSS}
	ol {
		list-style: decimal;
		margin-left: 24px;
		li {
			p {
				margin-bottom: 4px;
			}
		}
	}
`;

const EntryDetails = styled.div`
	${commonCSS}
	p {
		margin-bottom: 0;
	}
`;

const HighlightIcon = styled.div`
	font-family: Graphik, Arial, 'San Fransisco', sans-serif;
	font-weight: 500;
	font-size: 32px;
	line-height: 32px;
	letter-spacing: 0.0034rem;
	margin-bottom: 12px;
`;

const HighlightTitle = styled.div`
	font-family: Avenir, proxima-nova, Arial, sans-serif;
	font-weight: normal;
	font-size: 14px;
	line-height: 22px;
`;

const HighlightInfo = styled.div`
	font-family: Graphik, Arial, 'San Fransisco', sans-serif;
	font-weight: 500;
	font-size: 18px;
	line-height: 26px;
	letter-spacing: 0.0034rem;
	@media screen and (max-width: 768px) {
		font-size: 16px;
		line-height: 24px;
	}
`;

const Highlight = ({ icon, title, info }: any) => {
	return (
		<div>
			<HighlightIcon>{icon}</HighlightIcon>
			<HighlightTitle>{title}</HighlightTitle>
			<HighlightInfo>{info}</HighlightInfo>
		</div>
	);
};

// mapboxgl.accessToken =
// 	'pk.eyJ1IjoiaGVhZG91dC1tYXBzIiwiYSI6ImNrYTVhNndrOTA3ancza2xoYnh6cmFycmwifQ.MdI5qhSaOY5EUXIdWdExAw';
mapboxgl.accessToken =
	'pk.eyJ1Ijoiamhuc21sIiwiYSI6ImNraWhrMDJ0YzA4dDcyeW1sYXpsazgzcXgifQ.wwYU47d57UyY0k6PbM5L0w';

// @ts-expect-error TS(7034): Variable 'hoveredStateId' implicitly has type 'any... Remove this comment to see the full error message
let hoveredStateId = null;

class GlobalMap extends Component<any, any> {
	mapContainer: HTMLDivElement | null = null;
	state = {
		currentCountry: null,
		map: null,
	};

	componentDidMount() {
		const { allCountries } = this.props;
		const allCountryISO3 = allCountries.map((data: any) => data['iso3']);
		const map = new mapboxgl.Map({
			container: this.mapContainer,
			style: 'mapbox://styles/jhnsml/ckjl0rw420gim19pbgah0g1ik',
			center: [0, 20],
			zoom: 1,
			minZoom: 1,
			maxZoom: 8,
			localIdeographFontFamily:
				"Graphik, Arial,'San Francisco', sans-serif",
			renderWorldCopies: true,
			maxBounds: [
				[-168, -64], // Southwest coordinates
				[192, 84], // Northeast coordinates
			],
		});
		map.dragRotate.disable();
		map.touchZoomRotate.disableRotation();
		this.setState({ map });
		map.on('load', async () => {
			const {
				noRestrictions,
				partialRestrictions,
				completeRestrictions,
			} = allCountries
				.filter((data: any) => data.name)
				.reduce(
					(acc: any, country: any) => {
						switch (country.status) {
							case 'No Restrictions':
								return {
									...acc,
									noRestrictions: [
										...acc.noRestrictions,
										country.iso3,
									],
								};
							case 'Partial Restrictions':
								return {
									...acc,
									partialRestrictions: [
										...acc.partialRestrictions,
										country.iso3,
									],
								};
							case 'Complete Restrictions':
								return {
									...acc,
									completeRestrictions: [
										...acc.completeRestrictions,
										country.iso3,
									],
								};
							default:
								return acc;
						}
					},
					{
						noRestrictions: [],
						partialRestrictions: [],
						completeRestrictions: [],
					},
				);

			map.addSource('countries', {
				type: 'geojson',
				data: '/countries.geojson',
				generateId: true,
			});

			map.setFilter(
				'no-restrictions',
				['in', 'iso_a3'].concat(noRestrictions),
			);
			map.setFilter(
				'partial-restrictions',
				['in', 'iso_a3'].concat(partialRestrictions),
			);
			map.setFilter(
				'complete-restrictions',
				['in', 'iso_a3'].concat(completeRestrictions),
			);

			map.addLayer({
				id: 'country-fills',
				type: 'fill',
				source: 'countries',
				layout: {},
				paint: {
					'fill-color': '#ffffff',
					'fill-opacity': 0,
				},
			});

			map.addLayer({
				id: 'country-strokes',
				type: 'line',
				source: 'countries',
				layout: {},
				paint: {
					'line-color': '#fff',
					'line-width': [
						'case',
						['boolean', ['feature-state', 'hover'], false],
						1,
						0,
					],
				},
			});

			map.on('mousemove', 'country-fills', function (e: any) {
				if (
					e.features.length > 0 &&
					allCountryISO3.includes(e.features[0].properties['iso_a3'])
				) {
					// @ts-expect-error TS(7005): Variable 'hoveredStateId' implicitly has an 'any' ... Remove this comment to see the full error message
					if (hoveredStateId) {
						map.setFeatureState(
							{
								source: 'countries',
								id: hoveredStateId,
							},
							{
								hover: false,
							},
						);
					}
					hoveredStateId = e.features[0].id;
					map.setFeatureState(
						{
							source: 'countries',
							id: hoveredStateId,
						},
						{
							hover: true,
						},
					);
				}
			});

			map.on('mouseleave', 'countries', function () {
				// @ts-expect-error TS(7005): Variable 'hoveredStateId' implicitly has an 'any' ... Remove this comment to see the full error message
				if (hoveredStateId) {
					map.setFeatureState(
						{
							source: 'countries',
							id: hoveredStateId,
						},
						{
							hover: false,
						},
					);
				}
				hoveredStateId = null;
			});

			map.on('click', 'countries', (e: any) => {
				if (
					allCountryISO3.includes(e.features[0].properties['iso_a3'])
				) {
					let currentCountry = allCountries.find(
						({ iso3 }: any) =>
							iso3 === e.features[0].properties['iso_a3'],
					);

					this.setState({
						currentCountry,
					});

					map.flyTo({
						center: e.lngLat,
						essential: false,
						zoom: 2.8,
						bearing: 0,
						speed: 0.8,
						curve: 1,
					});
				}
			});
		});
	}

	render() {
		const { currentCountry, map } = this.state;
		return (
			<StyledContainer>
				<div className='map-container'>
					<div
						ref={el => (this.mapContainer = el) as any}
						className='mapContainer'
					/>

					{currentCountry && (
						<div id='country-info'>
							<Conditional
								if={(currentCountry as any).name !== ''}
							>
								<h2 id='country-name'>
									{(currentCountry as any).name}
								</h2>
							</Conditional>
							<div
								className='country-info-close'
								onClick={() => {
									this.setState(
										{ currentCountry: null },
										() => {
											// @ts-expect-error TS(2531): Object is possibly 'null'.
											map.flyTo({
												center: [0, 20],
												zoom: 1.2,
												essential: false,
												bearing: 0,
												speed: 0.8,
												curve: 1,
											});
										},
									);
								}}
							>
								{CLOSE}
							</div>

							<Conditional
								if={(currentCountry as any).status !== ''}
							>
								<div id='country-status'>
									<StatusText
										text={(currentCountry as any).status}
									/>
								</div>
							</Conditional>

							<Conditional
								if={(currentCountry as any).whoCanEnter !== ''}
							>
								<EntryDetails>
									<h3>Who can enter?</h3>
									<Markdown
										source={
											(currentCountry as any).whoCanEnter
										}
									/>
								</EntryDetails>
							</Conditional>
							<TravelRules>
								<h3>Rules for travelers</h3>
								<ol>
									<Conditional
										if={
											(currentCountry as any)
												.quarantineRules !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.quarantineRules
												}
											/>
										</li>
									</Conditional>

									<Conditional
										if={
											(currentCountry as any)
												.healthCheckUp !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.healthCheckUp
												}
											/>
										</li>
									</Conditional>

									<Conditional
										if={
											(currentCountry as any)
												.freeTextContent !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.freeTextContent
												}
											/>
										</li>
									</Conditional>

									<Conditional
										if={
											(currentCountry as any)
												.covidCertificate !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.covidCertificate
												}
											/>
										</li>
									</Conditional>

									<Conditional
										if={
											(currentCountry as any)
												.documents !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.documents
												}
											/>
										</li>
									</Conditional>

									<Conditional
										if={
											(currentCountry as any)
												.travelInsurance !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.travelInsurance
												}
											/>
										</li>
									</Conditional>

									<Conditional
										if={
											(currentCountry as any)
												.downloadApps !== ''
										}
									>
										<li>
											<Markdown
												source={
													(currentCountry as any)
														.downloadApps
												}
											/>
										</li>
									</Conditional>
								</ol>
							</TravelRules>
							<HighlightsWrapper>
								<Conditional
									if={
										(currentCountry as any)
											.quarantineRestrictions !== ''
									}
								>
									<Highlight
										icon={'🏡'}
										title={'Quarantine'}
										info={(
											currentCountry as any
										).quarantineRestrictions.replace(
											' Quarantine',
											'',
										)}
									/>
								</Conditional>

								<Conditional
									if={
										(currentCountry as any).attractions !==
										''
									}
								>
									<Highlight
										icon={'🏰'}
										title={'Tourist Attractions'}
										info={
											(currentCountry as any).attractions
										}
									/>
								</Conditional>

								<Conditional
									if={
										(currentCountry as any)
											.publicTransport !== ''
									}
								>
									<Highlight
										icon={'🚌'}
										title={'Public Transport'}
										info={
											(currentCountry as any)
												.publicTransport
										}
									/>
								</Conditional>

								<Conditional
									if={(currentCountry as any).dining !== ''}
								>
									<Highlight
										icon={'🍻'}
										title={'Dining & Bars'}
										info={(currentCountry as any).dining}
									/>
								</Conditional>

								<Conditional
									if={
										(currentCountry as any).landBorders !==
										''
									}
								>
									<Highlight
										icon={'🚧'}
										title={'Land Borders'}
										info={
											(currentCountry as any).landBorders
										}
									/>
								</Conditional>
							</HighlightsWrapper>
							<div>
								<a
									id='country-page-link'
									href={`/covid-travel-restrictions/${(
										currentCountry as any
									).name
										.replace(/\s+/g, '-')
										.toLowerCase()}`}
									target='_blank'
									rel='noopener noreferrer'
								>
									Know More Details
									<span
										css={`
											svg {
												height: 6px;
												display: inline;
												margin-top: -5px;
												path {
													stroke: #03829d;
												}
											}
										`}
									>
										<Chevron orientation='right' />
									</span>
								</a>
							</div>
						</div>
					)}
					<div
						css={`
							position: absolute;
							bottom: 30px;
							right: 0;
							padding: 16px;
							border: 1px solid #bdbcbc;
							border-radius: 8px;
							background: white;
							width: 250px;
							z-index: 2;

							@media (max-width: 768px) {
								padding: 12px 20px;
								position: relative;
								width: 100%;
								margin-top: 24px;
								z-index: 1;
							}
						`}
					>
						<div id='status-text'>
							<StatusText text='Complete Restrictions' />
							<StatusText text='Partial Restrictions' />
							<StatusText text='No Restrictions' />
						</div>
					</div>
				</div>
			</StyledContainer>
		);
	}
}

export default GlobalMap;
