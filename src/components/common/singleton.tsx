import React from 'react';

type Props = {
    className?: string;
};

class Singleton extends React.Component<Props> {

	shouldComponentUpdate() {
		return false;
	}

	render() {
		return (
			<div className={`singleton-class ${this.props.className || ''}`}>
				{this.props.children}
			</div>
		);
	}
}

export default Singleton;
