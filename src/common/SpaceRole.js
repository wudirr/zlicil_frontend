//空间角色枚举
export const SPACE_ROLE_ENUM = {
    VIEWER: "viewer",
    EDITOR: "editor",
    ADMIN: "admin"
}
//空间角色文本映射
export const SPACE_ROLE_MAP = {
    viewer: "浏览者",
    editor: "编辑者",
    admin: "管理员",
}
//空间角色选项映射
export const SPACE_ROLE_OPTIONS = Object.keys(SPACE_ROLE_MAP).map(key => {
    return {
        label: SPACE_ROLE_MAP[key],
        value: key
    }
})
