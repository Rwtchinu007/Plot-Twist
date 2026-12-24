import { useEffect, useState } from "react"
import { getErrorMessage } from "../../Shared/getErrorMessage"

// Loads data when a page opens. "load" is only used the first time and on retry.
export const useLoad = (load) => {
    const [ state, setState ] = useState({ data: null, error: null })

    const run = () => load()
        .then(data => setState({ data, error: null }))
        .catch(error => setState({ data: null, error: getErrorMessage(error, 'We could not load this. Please try again.') }))

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { run() }, [])

    return {
        ...state,
        setData: (data) => setState({ data, error: null }),
        handleRetry: () => { setState({ data: null, error: null }); run() },
    }
}
