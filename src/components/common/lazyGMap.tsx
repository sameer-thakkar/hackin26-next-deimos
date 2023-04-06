import React from 'react';

import wrapWithOnVisible from './wrapWithOnVisible';

type OwnProps = {
	lat?: number;
	lng?: number;
	visible?: boolean;
	width?: string;
	height?: string;
	zoom?: number;
	loadingMessage?: string;
	options?: any;
};

type State = any;

type Props = OwnProps & typeof GMap.defaultProps;

export class GMap extends React.PureComponent<Props, State> {
	static defaultProps = {
		width: '',
		height: '',
		zoom: 14,
		loadingMessage: 'Loading map ...',
		options: { scrollwheel: false },
	};

	// @ts-expect-error TS(2370): A rest parameter must be of an array type.
	constructor(...args: Props) {
		// @ts-expect-error TS(2556): A spread argument must either have a tuple type or... Remove this comment to see the full error message
		super(...args);
		this.state = {
			gmaps: null,
			marker: null,
		};
	}
	componentDidMount() {
		if (this.props.visible) {
			this.fetchGoogleMapsChunk();
		}
	}
	UNSAFE_componentWillReceiveProps(nextProps: any) {
		if (!this.props.visible && nextProps.visible) {
			this.fetchGoogleMapsChunk();
		}
	}
	fetchGoogleMapsChunk = () => {
		// @ts-expect-error TS(7016): Could not find a declaration file for module 'reac... Remove this comment to see the full error message
		import(/* webpackChunkName: 'GoogleMaps' */ 'react-gmaps').then(
			component => {
				this.setState({
					gmaps: component.Gmaps,
					marker: component.Marker,
				});
			},
		);
	};
	render() {
		const { gmaps: Gmaps, marker: Marker } = this.state;
		const { lat, lng, width, height, zoom, loadingMessage, options } =
			this.props;
		if (Gmaps && Marker) {
			return (
				<Gmaps
					lat={lat}
					lng={lng}
					width={width}
					height={height}
					zoom={zoom}
					loadingMessage={loadingMessage}
					params={{
						v: '3.exp',
						key: 'AIzaSyASJdYx_PaF1NYURepT0FuEgqJIgy0wt30',
					}}
					options={options}
				>
					<Marker lat={lat} lng={lng} />
				</Gmaps>
			);
		}
		const style = {
			background: '#E7E7E7',
			width,
			height,
		};
		return <div className='lazy-map-wrapper' style={style} />;
	}
}

const LazyGMap = wrapWithOnVisible(GMap, { percent: -100 });

export default LazyGMap;
