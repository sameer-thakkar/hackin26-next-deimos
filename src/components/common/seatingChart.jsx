import React from 'react';
import PropTypes from 'prop-types';
import { formatTime } from 'Utils/dateUtils';
import { getMaxSubarrayIncreasingByN } from 'Utils/arrayUtils';

export default class SeatingChart extends React.Component {
	static propTypes = {
		svg: PropTypes.string.isRequired,
		className: PropTypes.string,
		onRefreshCallback: PropTypes.func,
		onSvgClick: PropTypes.func,
		onSvgHover: PropTypes.func,
		selectedTourId: PropTypes.number,
		tourIds: PropTypes.array,
		seatmapData: PropTypes.object,
		dynamicallySetHeight: PropTypes.bool,
	};

	componentDidMount() {
		this.refreshSvg();
	}

	componentDidUpdate() {
		this.refreshSvg();
	}

	getRowData(items) {
		if (items.size === 0) {
			return {
				text: null,
				maxContSeats: 0,
			};
		}
		const { beginIndex, maxCount } = getMaxSubarrayIncreasingByN(
			1,
			items.map(item => item.get('rowNumber')),
		);

		return {
			text: `${items.getIn([beginIndex, 'code'])}-${items.getIn([
				beginIndex + (maxCount - 1),
				'code',
			])}`,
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
		const groupsByRowName = availableSeats.groupBy(x => x.get('rowName'));
		const rowMap = [];
		groupsByRowName.forEach(items => {
			const rowName = items.getIn([0, 'rowName']);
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
			.take(1)
			.map(item => formatTime(item.get('startTime')))
			.join(', ');
		return `Timing: ${timingText}`;
	}

	getAvailableSeats() {
		const { seatmapData } = this.props;
		if (seatmapData && seatmapData.size) {
			const seatDetailsForFirstTimeSlot = seatmapData
				.take(1)
				.map((item, index) => (
					<div className='outerDiv' key={index}>
						<div className='seatNumber'>
							{this.getPopupText(item.get('availableSeats'))}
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
			const elmToInsertBefore = svgDocument.querySelector('svg')
				.firstElementChild;
			const parentElm = elmToInsertBefore.parentNode;
			parentElm.insertBefore(defsElm, elmToInsertBefore);
			this.svgSeatingChartContainer.innerHTML = parentElm.outerHTML;
		}
	};

	setSvgMaxHeight() {
		const svgElement = this.seatingChartWrapper.firstChild.firstChild;
		svgElement.style.maxHeight = this.seatingChartWrapper.offsetHeight;
	}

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
					if (seatmapData.size) {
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
		const availableSeatsDivData = this.getAvailableSeats();
		return (
			<div
				className='seating-chart-wrapper'
				ref={node => {
					this.seatingChartWrapper = node;
				}}
			>
				<div
					className={`seating-chart-svg ${
						this.props.className || ''
					}`}
					onMouseLeave={() => this.handleHover(0)}
					ref={node => {
						this.svgSeatingChartContainer = node;
					}}
				/>
				<div id='availableSeats'>{availableSeatsDivData}</div>
			</div>
		);
	}
}
