const Button = ({
    children,
    className = "",
    type = "button",
    onClick,
    ...props
}) => {
    return (
        <button
            type={type}
            className={`appButton ${className}`.trim()}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
