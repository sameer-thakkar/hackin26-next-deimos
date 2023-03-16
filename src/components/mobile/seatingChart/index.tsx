import React from 'react';
import groupBy from 'lodash.groupby';
import { formatTime } from 'Utils/dateUtils';
import { getMaxSubarrayIncreasingByN } from 'Utils/arrayUtils';

import { ISeatingChartMobile } from './interface';

import { SeatingChartWrapper } from './style';

export default class SeatingChart extends React.Component<
	ISeatingChartMobile,
	Record<string, undefined>
> {
	private svgSeatingChartContainer: any;
	private seatingChartWrapper: HTMLDivElement;

	componentDidMount() {
		this.refreshSvg();
	}

	componentDidUpdate() {
		this.refreshSvg();
	}

	getRowData(items) {
		if (items.length === 0) {
			return {
				text: null,
				maxContSeats: 0,
			};
		}
		const { beginIndex, maxCount } = getMaxSubarrayIncreasingByN(
			1,
			items.map(item => item?.rowNumber),
		);

		return {
			text: `${items?.[beginIndex]?.code}-${
				// @ts-ignore
				items?.beginIndex + (maxCount - 1)?.code
			}`,
			maxContSeats: maxCount,
		};
	}

	getRowsText(rowMap) {
		const rowsToShow = rowMap.filter(row => row.maxContSeats >= 4);
		const maxThreeRows = rowsToShow.slice(0, 3);
		const resultHTML = maxThreeRows.map((row, index) => {
			const rowName = row.rowName;
			const text = row.text;
			return <div key={index}>{`Row ${rowName}: Seats ${text}`}</div>;
		});
		const moreRows = rowMap.length - maxThreeRows.length;
		const moreRowsHTML =
			moreRows > 0 ? (
				<div>
					{maxThreeRows.length
						? `+ ${moreRows} more rows.`
						: `Available in ${moreRows} rows`}
				</div>
			) : null;
		return (
			<div>
				<div>{resultHTML}</div>
				{moreRowsHTML}
			</div>
		);
	}

	getPopupText(availableSeats) {
		const groupsByRowName = groupBy(availableSeats, 'rowName');
		const rowMap = [];
		groupsByRowName.forEach(items => {
			const rowName = items?.[0]?.rowName;
			const rowData = this.getRowData(items);
			const mapValueData = {
				text: rowData.text,
				maxContSeats: rowData.maxContSeats,
				rowName,
			};
			rowMap.push(mapValueData);
		});
		return this.getRowsText(rowMap);
	}

	getAllTimeSlotsText() {
		const { seatmapData } = this.props;
		const timingText = seatmapData
			.slice(0, 1)
			.map(item => formatTime(item?.startTime))
			.join(', ');
		return `Timing: ${timingText}`;
	}

	getAvailableSeats() {
		const { seatmapData } = this.props;
		if (seatmapData && seatmapData.length) {
			const seatDetailsForFirstTimeSlot = seatmapData
				.slice(0, 1)
				.map((item, index) => (
					<div className='outerDiv' key={index}>
						<div className='seatNumber'>
							{this.getPopupText(item?.availableSeats)}
						</div>
					</div>
				));
			return (
				<div className='seatmapWrapper'>
					<div className='bestSeats'>Best Seats Available</div>
					{seatDetailsForFirstTimeSlot}
					<div>{this.getAllTimeSlotsText()}</div>
				</div>
			);
		}
		return null;
	}

	getLinearGradientOnHover = svgDocument => {
		if (svgDocument) {
			const defsElm = this.createLinearGradientCode(svgDocument);
			const elmToInsertBefore =
				svgDocument.querySelector('svg').firstElementChild;
			const parentElm = elmToInsertBefore.parentNode;
			parentElm.insertBefore(defsElm, elmToInsertBefore);
			this.svgSeatingChartContainer.innerHTML = parentElm.outerHTML;
		}
	};

	createLinearGradientCode = svgDocument => {
		let defsElm = svgDocument.querySelector('defs');
		const linearGradient =
			'<linearGradient id="red_gradient" gradientTransform="rotate(109)">' +
			'<stop offset="0%" stop-color="#ec1943"></stop>' +
			'<stop offset="100%" stop-color="#fd6280"></stop>' +
			'</linearGradient>';
		if (defsElm === null) {
			defsElm = document.createElement('defs');
			defsElm.innerHTML = linearGradient;
		} else {
			const newGradientChild = document.createElement('linearGradient');
			newGradientChild.setAttribute('id', 'red_gradient');
			newGradientChild.setAttribute('gradientTransform', 'rotate(109)');
			newGradientChild.innerHTML =
				'<stop offset="0%" stop-color="#ec1943"></stop>' +
				'<stop offset="100%" stop-color="#fd6280"></stop>';
			defsElm.appendChild(newGradientChild);
		}
		return defsElm;
	};

	refreshSvg() {
		const { seatmapData } = this.props;
		this.svgSeatingChartContainer.innerHTML = this.props.svg;
		// if (dynamicallySetHeight) this.setSvgMaxHeight();
		this.getLinearGradientOnHover(this.svgSeatingChartContainer);
		const selectedTourId = this.props.selectedTourId;
		const availableSeatsDiv = document.getElementById('availableSeats');
		this.props.tourIds.map(tourId => {
			const selector = `.${this.props.className} .tour-id-${tourId}`;
			const svgElements = document.querySelectorAll(selector);
			for (let i = 0; i < svgElements.length; i++) {
				const svgElement = svgElements[i];
				svgElement.addEventListener('mouseenter', () =>
					this.handleHover(tourId),
				);
				svgElement.addEventListener('click', () =>
					this.handleClick(tourId),
				);
				if (tourId === selectedTourId) {
					svgElement.setAttribute(
						'class',
						`${svgElement.className} selected`,
					);
					if (seatmapData.length) {
						const svgStyle = svgElement.getBoundingClientRect();
						const svgWidth = svgStyle.width / 2;
						const svgHeight = svgStyle.height / 2;
						availableSeatsDiv.style.display = 'block';
						availableSeatsDiv.style.left = `${
							svgStyle.left - svgWidth
						}px`;
						availableSeatsDiv.style.top = `${
							svgStyle.top - svgHeight
						}px`;
					}
				}
			}
			return false;
		});
	}

	handleClick = tourId => {
		const { onSvgClick } = this.props;
		if (onSvgClick) {
			onSvgClick(tourId);
		}
	};

	handleHover = tourId => {
		const { onSvgHover } = this.props;
		if (onSvgHover) {
			onSvgHover(tourId);
		}
	};

	render() {
		const { svg } = this.props,
			dangerouslySetInnerHTML = svg ? { __html: svg } : undefined;

		const availableSeatsDivData = this.getAvailableSeats();
		return (
			<SeatingChartWrapper
				className='seating-chart-wrapper'
				ref={node => {
					this.seatingChartWrapper = node;
				}}
				$isArabianGrandPrixProduct={
					this.props.isArabianGrandPrixProduct
				}
			>
				<div
					className={`seating-chart-svg ${
						this.props.className || ''
					}`}
					onMouseLeave={() => this.handleHover(0)}
					ref={node => {
						this.svgSeatingChartContainer = node;
					}}
					dangerouslySetInnerHTML={dangerouslySetInnerHTML}
				/>
				<div id='availableSeats'>{availableSeatsDivData}</div>
			</SeatingChartWrapper>
		);
	}
}
