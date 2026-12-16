import Actions from "./Actions";

function Post({author, title, text, onDelete, id}) {
    return (
        <article className="post">
            <h2>{title}</h2>
            <p className="post-text">{text}</p>
            <p className="post-author">
                <span className="post-author-mark" aria-hidden="true">
                    {(author || "?").charAt(0).toUpperCase()}
                </span>
                {author}
            </p>

            <Actions />

            {onDelete && (
            <button className="delete-button"
            onClick={() => onDelete(id)}>
                Удалить
            </button>
            )}
        </article>
    )
}

export default Post;