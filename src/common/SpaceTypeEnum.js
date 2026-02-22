export const SPACE_TYPE_ENUM = {
    PRIVATE: 0,
    TEAM: 1,
}
export const SPACE_TYPE_MAP = {
    0: '私有空间',
    1: '团队空间'
}
export const SPACE_TYPE_OPTIONS = Object.keys(SPACE_TYPE_MAP).map(key => {
    return {
        label: SPACE_TYPE_MAP[key],
        value: key
    }
})
