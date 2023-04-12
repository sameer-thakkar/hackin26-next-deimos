import { useEffect, useRef } from 'react';
/**
 * Tracks previous render value of any given variable/prop, similar to how `componentDidUpdate` second argument functions.
 * @param prop prop you want to keep track of
 * @returns value of prop in previous render cycle
 */
const usePreviousProps = <T>(prop: T): T => {
	const ref = useRef(prop);
	useEffect(() => {
		ref.current = prop;
	}, [prop]);

	return ref.current;
};

export default usePreviousProps;
