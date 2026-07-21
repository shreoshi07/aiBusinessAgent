/**
 * Reusable GraphQL Query strings for monday.com API v2
 */

export const ME_QUERY = `
  query GetCurrentAccountUser {
    me {
      id
      name
      email
      account {
        id
        name
      }
    }
  }
`;

export const GET_BOARD_QUERY = `
  query GetBoardDetails($boardId: [ID!]) {
    boards(ids: $boardId) {
      id
      name
      description
      state
      board_folder_id
      items_count
      columns {
        id
        title
        type
      }
      groups {
        id
        title
        color
        position
      }
    }
  }
`;

export const GET_BOARD_ITEMS_QUERY = `
  query GetBoardItems($boardId: [ID!], $limit: Int, $cursor: String) {
    boards(ids: $boardId) {
      id
      name
      description
      items_page(limit: $limit, cursor: $cursor) {
        cursor
        items {
          id
          name
          created_at
          updated_at
          state
          group {
            id
            title
            color
          }
          column_values {
            id
            text
            value
            type
            title
          }
        }
      }
    }
  }
`;

export const GET_ITEM_BY_ID_QUERY = `
  query GetItemById($itemId: [ID!]) {
    items(ids: $itemId) {
      id
      name
      created_at
      updated_at
      state
      group {
        id
        title
        color
      }
      column_values {
        id
        text
        value
        type
        title
      }
    }
  }
`;
