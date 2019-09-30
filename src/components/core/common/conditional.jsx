import PropTypes from 'prop-types';

const Conditional = props => (props.if ? props.children : null);

Conditional.propTypes = {
	if: PropTypes.any,
	children: PropTypes.node,
};

export default Conditional;
