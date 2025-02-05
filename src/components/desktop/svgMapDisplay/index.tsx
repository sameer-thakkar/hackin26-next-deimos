import React from 'react';

import type { ISvgMapDisplay } from 'Components/desktop/svgMapDisplay/interface';
import { SvgMapDisplayWrapper } from 'Components/desktop/svgMapDisplay/style';

export default class SvgMapDisplay extends React.Component<ISvgMapDisplay> {
	private svgSeatingChartContainer: any;
	// @ts-expect-error TS(2564): Property 'seatingChartWrapper' has no initializer ... Remove this comment to see the full error message
	private seatingChartWrapper: HTMLDivElement;

	componentDidMount() {
		this.refreshSvg();
	}

	componentDidUpdate() {
		this.refreshSvg();
	}

	getLinearGradientOnHover = (svgDocument: any) => {
		if (svgDocument) {
			const defsElm = this.createLinearGradientCode(svgDocument);
			const elmToInsertBefore =
				svgDocument.querySelector('svg').firstElementChild;
			const parentElm = elmToInsertBefore.parentNode;
			parentElm.insertBefore(defsElm, elmToInsertBefore);
			this.svgSeatingChartContainer.innerHTML = parentElm.outerHTML;
		}
	};

	getHoverCardData() {
		const { hoveredItemData } = this.props;
		if (hoveredItemData && hoveredItemData.length) {
			return (
				<div className='hovered-tour-data'>
					<div className='name'>{hoveredItemData?.tourId}</div>
				</div>
			);
		}
		return null;
	}

	createLinearGradientCode = (svgDocument: any) => {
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
		const { hoveredItemData, svg, className, selectedTourId, tourIds } =
			this.props;
		this.svgSeatingChartContainer.innerHTML = svg;
		this.getLinearGradientOnHover(this.svgSeatingChartContainer);
		const availableSeatsDiv = document.getElementById('availableSeats');
		tourIds.map(tourId => {
			const selector = `.${className} .tour-id-${tourId}`;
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
					if (hoveredItemData) {
						const svgStyle = svgElement.getBoundingClientRect();
						const svgWidth = svgStyle.width / 2;
						const svgHeight = svgStyle.height / 2;
						// availableSeatsDiv.style.display = 'block';
						// @ts-expect-error TS(2531): Object is possibly 'null'.
						availableSeatsDiv.style.left = `${
							svgStyle.left + svgWidth
						}px`;
						// @ts-expect-error TS(2531): Object is possibly 'null'.
						availableSeatsDiv.style.top = `${
							svgStyle.top + svgHeight
						}px`;
					}
				}
			}
			return false;
		});
	}

	handleClick = (tourId: any) => {
		if (this.props.onSvgClick) {
			this.props.onSvgClick(tourId);
		}
	};

	handleHover = (tourId: any) => {
		if (this.props.onSvgHover) {
			this.props.onSvgHover(tourId);
		}
	};

	render() {
		const { svg } = this.props,
			dangerouslySetInnerHTML = svg ? { __html: svg } : undefined;
		const hoverCardData = this.getHoverCardData();

		return (
			<SvgMapDisplayWrapper
				className='svg-map-display-wrapper'
				ref={node => {
					// @ts-expect-error TS(2322): Type 'HTMLDivElement | null' is not assignable to ... Remove this comment to see the full error message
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
					dangerouslySetInnerHTML={dangerouslySetInnerHTML}
				/>
				<div id='availableSeats'>
					<div className='content-inside'>{hoverCardData}</div>
				</div>
			</SvgMapDisplayWrapper>
		);
	}
}
