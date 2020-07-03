import React, { Component } from 'react';
import styled from 'styled-components';
import mapboxgl from 'mapbox-gl';
import StatusText from './statusText';
import { CLOSE, CHEVRON } from 'Assets/commonSvgs';
import { Markdown } from './elements';

const StyledContainer = styled.div`
	a {
		text-decoration: none;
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

	#country-info-bullets {
		margin: 0;
		font-size: 16px;
		line-height: 26px;
		list-style: disc;
	}

	#country-info-bullets > div > ul > li {
		margin-bottom: 0px;
	}

	#country-info-bullets + div {
		margin: 16px 0;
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

		#country-info-bullets > div > ul > li {
			font-size: 14px !important;
			line-height: 24px !important;
		}

		#country-info > div,
		#country-page-link,
		#country-govt,
		#country-visa {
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

mapboxgl.accessToken =
	'pk.eyJ1IjoiaGVhZG91dC1tYXBzIiwiYSI6ImNrYTVhNndrOTA3ancza2xoYnh6cmFycmwifQ.MdI5qhSaOY5EUXIdWdExAw';

let hoveredStateId = null;

class GlobalMap extends Component<any, any> {
	mapContainer: HTMLDivElement;
	state = {
		currentCountry: null,
		map: null,
	};

	componentDidMount() {
		const { allCountries } = this.props;
		const allCountryNames = allCountries.map((country) => country.name);
		const map = new mapboxgl.Map({
			container: this.mapContainer,
			style: 'mapbox://styles/headout-maps/ckb7o10fw4lvy1jqofc05l6xk',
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
		this.setState({ map });

		map.on('load', async () => {
			const {
				lowRiskCountries,
				mediumRiskCountries,
				highRiskCountries,
				extremeRiskCountries,
			} = allCountries.reduce(
				(acc, country) => {
					switch (country.status) {
						case 'Reopened for tourists from all countries':
							return {
								...acc,
								lowRiskCountries: [
									...acc.lowRiskCountries,
									country.name,
								],
							};
						case 'International travellers allowed from a few countries':
							return {
								...acc,
								mediumRiskCountries: [
									...acc.mediumRiskCountries,
									country.name,
								],
							};
						case 'Selected leisure and tourism activities are open for domestic travellers':
							return {
								...acc,
								highRiskCountries: [
									...acc.highRiskCountries,
									country.name,
								],
							};
						case 'All leisure and tourism activities are closed':
							return {
								...acc,
								extremeRiskCountries: [
									...acc.extremeRiskCountries,
									country.name,
								],
							};
						default:
							return acc;
					}
				},
				{
					lowRiskCountries: [],
					mediumRiskCountries: [],
					highRiskCountries: [],
					extremeRiskCountries: [],
				},
			);

			map.addSource('countries', {
				type: 'geojson',
				data: 'countries.geojson',
				generateId: true,
			});

			map.setFilter(
				'low-risk-countries',
				['in', 'admin'].concat(lowRiskCountries),
			);

			map.setFilter(
				'medium-risk-countries',
				['in', 'admin'].concat(mediumRiskCountries),
			);

			map.setFilter(
				'high-risk-countries',
				['in', 'admin'].concat(highRiskCountries),
			);

			map.setFilter(
				'extreme-risk-countries',
				['in', 'admin'].concat(extremeRiskCountries),
			);

			map.addLayer({
				id: 'country-strokes',
				type: 'line',
				source: 'countries',
				layout: {},
				paint: {
					'line-color': '#CC7E63',
					'line-width': [
						'case',
						['boolean', ['feature-state', 'hover'], false],
						2,
						0,
					],
				},
			});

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

			map.on('mousemove', 'country-fills', function (e) {
				if (
					e.features.length > 0 &&
					allCountryNames.includes(e.features[0].properties.admin)
				) {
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

			map.on('mouseleave', 'all-countries', function () {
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

			map.on('click', 'all-countries', (e) => {
				if (allCountryNames.includes(e.features[0].properties.admin)) {
					let currentCountry = allCountries.find(
						({ name }) => name === e.features[0].properties.admin,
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
						ref={(el) => (this.mapContainer = el)}
						className='mapContainer'
					/>
					{currentCountry && (
						<div id='country-info'>
							<h2 id='country-name'>{currentCountry.name}</h2>
							<div
								className='country-info-close'
								onClick={() => {
									this.setState(
										{ currentCountry: null },
										() => {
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
							<div id='country-status'>
								<StatusText text={currentCountry.status} />
							</div>

							<ul id='country-info-bullets'>
								<Markdown
									source={currentCountry.restrictions}
								/>
							</ul>
							<div>
								<a
									id='country-page-link'
									href={`/post-covid19-travelling-to-${currentCountry.name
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
										<CHEVRON orientation='right' />
									</span>
								</a>
							</div>

							{currentCountry.visa &&
								currentCountry.visa.match(
									/\bhttps?:\/\/\S+/gi,
								) && (
									<div>
										For Visa and Passport information,{' '}
										<a
											target='_blank'
											rel='noopener noreferrer'
											href={
												currentCountry.visa.match(
													/\bhttps?:\/\/\S+/gi,
												)[0]
											}
											id='country-visa'
										>
											click here.
										</a>
									</div>
								)}
							{currentCountry.govt &&
								currentCountry.govt.match(
									/\bhttps?:\/\/\S+/gi,
								) && (
									<div>
										Refer to{' '}
										<a
											target='_blank'
											rel='noopener noreferrer'
											href={
												currentCountry.govt.match(
													/\bhttps?:\/\/\S+/gi,
												)[0]
											}
											id='country-govt'
										>
											Government Website
										</a>{' '}
										for more information
									</div>
								)}
						</div>
					)}
					<div
						css={`
							position: absolute;
							bottom: 0;
							right: 0;
							padding: 16px;
							border: 1px solid #bdbcbc;
							border-radius: 8px;
							background: white;
							width: 512px;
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
							<StatusText text='All leisure and tourism activities are closed' />
							<StatusText text='Selected leisure and tourism activities are open for domestic travellers' />
							<StatusText text='International travellers allowed from a few countries' />
							<StatusText text='Reopened for tourists from all countries' />
						</div>
					</div>
				</div>
			</StyledContainer>
		);
	}
}

export default GlobalMap;
