import React from 'react';
import styled from 'styled-components';
//@ts-ignore
import { Chart, Line, defaults } from 'react-chartjs-2';

const Wrapper = styled.div`
	position: relative;
	display: flex;
	align-items: flex-end;

	.chart-wrapper {
		width: 100%;
		height: 350px;
	}

	#chartjs-tooltip {
		opacity: 1;
		position: absolute;
		background: white;
		color: #545454;
		border-radius: 8px;
		-webkit-transition: all 0.1s ease;
		transition: all 0.1s ease;
		pointer-events: none;
		-webkit-transform: translate(-50%, 0);
		transform: translate(-50%, 0);
		border: 1px solid #c4c4c4;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.chartjs-tooltip-key {
		display: inline-block;
		width: 10px;
		height: 10px;
		margin-right: 10px;
	}
	#chartjs-tooltip thead {
		font-family: 'Graphik';
		font-size: 13.5px;
		text-align: left;
	}

	#chartjs-tooltip thead th {
		padding-bottom: 5px;
	}

	#chartjs-tooltip tbody {
		font-family: 'Avenir';
		font-size: 13.5px;
	}
`;

// Format MM/DD/YYYY to ex: 24 Apr
const formatDates = (date) => {
	const oldFormat = new Date(date);
	const dateTimeFormat = new Intl.DateTimeFormat('en', {
		month: 'short',
		day: '2-digit',
	});
	const [{ value: month }, , { value: day }] = dateTimeFormat.formatToParts(
		oldFormat,
	);

	const formattedDate = `${day} ${month}`;
	return formattedDate;
};

class LineGraph extends React.Component<any, any> {
	constructor(props) {
		super(props);
		Chart.plugins.register({
			beforeDraw: function (c) {
				var legends = c.legend.legendItems;
				legends.forEach(function (e) {
					e.lineWidth = 2;
				});
			},
		});
		defaults.pointHitDetectionRadius = 1;
		defaults.global.elements.line.tension = 0.165;
		defaults.global.elements.line.borderWidth = 3.5;
		defaults.global.elements.point.radius = 3;
		defaults.global.elements.point.pointStyle = 'square';
		defaults.global.defaultLineHeight = 1.4;
		defaults.global.defaultFontColor = 'rgba(84, 84, 84, 1)';
		defaults.global.maintainAspectRatio = false;
	}

	render() {
		const {
			data: { newRecovered, newCases, dates },
			country,
		} = this.props;

		let formattedDates = dates.map((el) => {
			return formatDates(el);
		});

		const colors = {
			cases: {
				mainColor: 'rgba(239, 76, 76, 1)',
				gradientColorOne: 'rgba(255, 216, 216, 1)',
				gradientColorTwo: 'rgba(255, 216, 216, 0)',
			},
			recovered: {
				mainColor: 'rgba(19, 189, 104, 1)',
				gradientColorOne: 'rgba(242, 253, 235, 1)',
				gradientColorTwo: 'rgba(242, 253, 235, 0.1)',
			},
			transparent: 'rgba(0, 0, 0, 0)',
			white: '#ffffff',
			textColor: 'rgba(84, 84, 84, 1)',
			toolTipBackground: 'rgba(84, 84, 84, 0.9)',
		};

		const fonts = {
			title: 'Graphik',
			body: 'Avenir',
		};

		const customTooltips = function (tooltip) {
			// Tooltip Element
			let tooltipEl = document.getElementById('chartjs-tooltip');

			if (!tooltipEl) {
				tooltipEl = document.createElement('div');
				tooltipEl.id = 'chartjs-tooltip';
				tooltipEl.innerHTML = '<table></table>';
				document.getElementById('wrapper').appendChild(tooltipEl);
			}

			// Hide if no tooltip
			if (tooltip.opacity === 0) {
				tooltipEl.style.opacity = '0';
				return;
			}

			// Set caret Position
			tooltipEl.classList.remove('above', 'below', 'no-transform');
			if (tooltip.xAlign) {
				tooltipEl.classList.add(tooltip.xAlign);
			} else {
				tooltipEl.classList.add('no-transform');
			}

			function getBody(bodyItem) {
				return bodyItem.lines;
			}

			// Set Text
			if (tooltip.body) {
				const titleLines = tooltip.title || [];
				const bodyLines = tooltip.body.map(getBody);

				let innerHtml = '<thead>';

				titleLines.forEach(function (title) {
					innerHtml += `<tr><th>${title}</th></tr>`;
				});
				innerHtml += '</thead><tbody>';

				tooltip.labelColors.reverse();
				bodyLines.reverse().forEach(function (body, i) {
					// console.log();
					const colors = tooltip.labelColors[i];
					let style = `background: ${colors.backgroundColor};`;
					style += `border: 1.5px solid ${colors.borderColor};"`;
					const span = `<span class="chartjs-tooltip-key" style="${style}"></span>`;
					innerHtml += `<tr><td>${span} ${body}</td></tr>`;
				});
				innerHtml += '</tbody>';

				const tableRoot = tooltipEl.querySelector('table');
				tableRoot.innerHTML = innerHtml;
			}

			// Display, position, and set styles for font
			tooltipEl.style.opacity = '1';
			tooltipEl.style.left = tooltip.caretX + 'px';
			tooltipEl.style.top = 10 + tooltip.caretY + 'px';
			tooltipEl.style.fontFamily = tooltip._fontFamily;
			tooltipEl.style.fontSize = tooltip.fontSize;
			tooltipEl.style.fontStyle = tooltip._fontStyle;
			tooltip.yPadding = 10;
			tooltip.xPadding = 14;
			tooltipEl.style.padding =
				tooltip.yPadding + 'px ' + tooltip.xPadding + 'px';
		};

		const customLabel = (tooltip, data) => {
			const label = data.datasets[tooltip.datasetIndex].label || '';
			const value = parseFloat(tooltip.value).toLocaleString('en');
			return `${label}: ${value}`;
		};
		return (
			<Wrapper id='wrapper'>
				<div className='chart-wrapper'>
					<Line
						data={{
							labels: formattedDates,
							datasets: [
								{
									label: 'Recovered',
									data: newRecovered,
									backgroundColor:
										colors.recovered.gradientColorOne,
									borderColor: colors.recovered.mainColor,
									order: 1,
								},
								{
									label: 'Confirmed',
									data: newCases,
									backgroundColor:
										colors.cases.gradientColorOne,
									borderColor: colors.cases.mainColor,
									order: 2,
								},
							],
						}}
						options={{
							title: {
								display: true,
								text: `Data for Last 30 days - ${country}`,
								fontSize: 16,
								fontWeight: 400,
								fontFamily: fonts.title,
							},
							onHover: function (event) {
								event.srcElement.style.cursor = 'default';
								let ci = this.chart;
								[
									ci.getDatasetMeta(0),
									ci.getDatasetMeta(1),
								].forEach((el) => {
									el.hidden = false;
								});
							},
							legend: {
								reverse: true,
								position: 'bottom',
								fillColor: '#545454',
								onClick: null,
								onHover: function (e, legendItem) {
									e.srcElement.style.cursor = 'pointer';
									const index = legendItem.datasetIndex;
									let ci = this.chart;

									[
										ci.getDatasetMeta(0),
										ci.getDatasetMeta(1),
									].forEach((el) => {
										el.hidden = true;
									});
									ci.getDatasetMeta(index).hidden = false;
								},
								labels: {
									boxWidth: 14,
									fontSize: 14,
									fontFamily: fonts.body,
								},
							},
							tooltips: {
								enabled: false,
								intersect: false,
								mode: 'index',
								custom: customTooltips,
								callbacks: {
									label: customLabel,
								},
							},
							scales: {
								xAxes: [
									{
										gridLines: {
											drawBorder: false,
											color: colors.transparent,
										},
										ticks: {
											fontFamily: fonts.body,
											autoSkip: true,
											maxTicksLimit: 5,
											maxRotation: 0,
											minRotation: 0,
										},
									},
								],
								yAxes: [
									{
										stacked: true,
										gridLines: {
											drawBorder: false,
											color: colors.transparent,
										},
										ticks: {
											fontFamily: fonts.body,
											autoSkip: true,
											maxTicksLimit: 7,
										},
									},
								],
							},
						}}
					/>
				</div>
			</Wrapper>
		);
	}
}

export default LineGraph;
