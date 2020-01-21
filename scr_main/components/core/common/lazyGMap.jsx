import React from 'react';
import PropTypes from 'prop-types';
import wrapWithOnVisible from './wrapWithOnVisible';

export class GMap extends React.PureComponent {
	constructor(...args) {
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
	componentWillReceiveProps(nextProps) {
		if (!this.props.visible && nextProps.visible) {
			this.fetchGoogleMapsChunk();
		}
	}
	fetchGoogleMapsChunk = () => {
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
		const {
			lat,
			lng,
			width,
			height,
			zoom,
			loadingMessage,
			options,
		} = this.props;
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

GMap.defaultProps = {
	width: '',
	height: '',
	zoom: 14,
	loadingMessage: 'Loading map ...',
	options: { scrollwheel: false },
};

GMap.propTypes = {
	lat: PropTypes.number.isRequired,
	lng: PropTypes.number.isRequired,
	visible: PropTypes.bool.isRequired,
	width: PropTypes.string,
	height: PropTypes.string,
	zoom: PropTypes.number,
	loadingMessage: PropTypes.string,
	options: PropTypes.object,
};

const LazyGMap = wrapWithOnVisible(GMap, { percent: -100 });

export default LazyGMap;
