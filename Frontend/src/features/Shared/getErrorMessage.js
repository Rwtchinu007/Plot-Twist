// The message the backend sent with a failed request, or the fallback when there is none
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
    error.response?.data?.message || error.response?.data?.errors?.[ 0 ]?.msg || fallback
