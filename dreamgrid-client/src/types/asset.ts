export type AssetCategory =
    | 'Battlemap'
    | 'WorldMap'
    | 'Illustration'
    | 'Handout'
    | 'Background'

export type AssetSort =
    | 'createdAt'
    | 'name'
    | 'size'

export type SortDirection = 'asc' | 'desc'

export interface Asset {
    id: string
    name: string
    originalFileName: string
    category: AssetCategory
    contentType: string
    width: number
    height: number
    fileSize: number
    thumbnailSize: number
    totalSize: number
    aspectRatio: number
    createdAt: string
}