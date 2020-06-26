import React from 'react';
import styled from 'styled-components';
//@ts-ignore
import { Chart, Doughnut } from 'react-chartjs-2';
import { ARROW } from 'Assets/commonSvgs';

const Wrapper = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	border: 1px solid #c4c4c4;
	border-radius: 5px;
	padding: 24px 40px;
	width: 256px;

	@media (max-width: 480px) {
		margin: 0 auto;
	}

	.chart-wrapper {
		margin-left: -93px;
	}

	.info {
		display: grid;
		grid-auto-flow: row;
		grid-auto-columns: max-content;
		grid-gap: 24px;
		font-family: Avenir;
	}

	.confirmed,
	.recovered {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: max-content;
		grid-gap: 12px;
		font-weight: 500;
	}

	.confirmed {
		color: #d60404;
	}

	.recovered {
		color: #088943;
	}

	.data .total {
		font-size: 24px;
		line-height: 26px;
		font-family: Graphik;
		font-weight: 500;
	}

	.data {
		display: grid;
		grid-auto-flow: row;
		grid-auto-columns: max-content;
		grid-gap: 4px;
		font-family: 'Graphik';
		font-weight: 500;
		font-size: 16px;
		line-height: 24px;
		letter-spacing: 0.0055em;
	}

	.percent {
		font-family: Graphik;
		font-weight: 500;
		font-size: 14px;
		line-height: 24px;
		color: #888888;
		display: flex;
		svg {
			margin-left: 8px;
			margin-top: 4px;
		}
	}
`;

const calcPercentage = (prevData, curData) => {
	const formula = ((curData - prevData) / prevData) * 100;
	const num = parseFloat(formula.toFixed(2));
	return Math.abs(num);
};

class DoughnutGraph extends React.Component<any, any> {
	render() {
		const {
			data: {
				last7DaysData: {
					currentWeekRecovered,
					currentWeekCases,
					prevWeekCases,
					prevWeekRecovered,
				},
			},
		} = this.props;

		const data = (canvas) => {
			const doughnutChartCtx = canvas.getContext('2d');
			const recoveryPercentage =
				(currentWeekRecovered / currentWeekCases) * 100;

			Chart.pluginService.register({
				beforeDraw: function (chart) {
					const width = chart.chart.width,
						height = chart.chart.height,
						ctx = doughnutChartCtx;

					ctx.restore();

					ctx.font = `20px Graphik`;
					ctx.textBaseline = 'middle';

					const text = `${recoveryPercentage.toFixed(2)}%`;
					const textX = Math.round(
						(width - ctx.measureText(text).width) / 2,
					);
					const textY = height / 1.475;
					/* If the chart doesn't have title change the denominator from 1.475 to 2 */

					ctx.fillStyle = '#545454';
					ctx.fillText(text, textX, textY);
					ctx.save();
				},
			});
			return {
				labels: ['Recovered', 'Confirmed'],
				datasets: [
					{
						data: [recoveryPercentage, 100 - recoveryPercentage],
						backgroundColor: ['#E5A900', '#dddddd'],
					},
				],
			};
		};

		const casesPercentage = calcPercentage(prevWeekCases, currentWeekCases);
		const recoveredPercentage = calcPercentage(
			prevWeekRecovered,
			currentWeekRecovered,
		);

		return (
			<Wrapper>
				<div
					css={`
						font-family: Graphik;
						font-weight: 600;
						font-size: 16px;
						line-height: 24px;
						letter-spacing: 0.0135em;
					`}
				>
					Last 7 days
				</div>
				<div className='info'>
					<div className='chart-wrapper'>
						<Doughnut
							data={data}
							options={{
								title: {
									display: true,
									text: 'Recovery Rate',
									fontSize: 16,
									fontColor: '#A46E00',
								},
								cutoutPercentage: 82.5 /* Controls the white space in the center.  */,
								responsive: true,
								tooltips: {
									enabled: false,
								},
								legend: {
									display: false,
								},
							}}
						/>
					</div>

					<div className='confirmed'>
						<div className='data'>
							<div>Confirmed</div>
							<div className='total'>
								{currentWeekCases.toLocaleString('US')}
							</div>
						</div>
						<div className='percent'>
							{casesPercentage}%{' '}
							<ARROW
								orientation={
									currentWeekCases > prevWeekCases
										? 'up'
										: 'bottom'
								}
							/>
						</div>
					</div>
					<div className='recovered'>
						<div className='data'>
							<div>Recovered</div>
							<div className='total'>
								{currentWeekRecovered.toLocaleString('US')}
							</div>
						</div>
						<div className='percent'>
							{recoveredPercentage}%{' '}
							<ARROW
								orientation={
									currentWeekRecovered > prevWeekRecovered
										? 'up'
										: 'bottom'
								}
							/>
						</div>
					</div>
				</div>
			</Wrapper>
		);
	}
}

export default DoughnutGraph;
