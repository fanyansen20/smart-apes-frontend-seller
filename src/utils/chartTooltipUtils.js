export function div({ children, style, className, ...rest }) {
  return {
    children,
    tagName: "div",
    style,
    className,
    ...rest,
  };
}

export function render(dom) {
  let html = "";

  if (typeof dom === "string") {
    return dom;
  }

  // Incase params is a VirtualElement,
  // Render tag then childen

  const { tagName, className, style, children, ...rest } = dom;
  html += `<${tagName}`;
  // Render className
  if (className) {
    html += ` class="${className}"`;
  }

  //Render style
  if (style) {
    html += ` style="`;
    Object.keys(style).forEach((styleKey) => {
      if (style && style[styleKey]) {
        html += `${styleKey}:${style[styleKey]};`;
      }
    });
    html += `"`;
  }

  if (rest) {
    Object.keys(rest).forEach((attribute) => {
      if (rest && rest[attribute]) {
        html += ` ${attribute}="${rest[attribute]}"`;
      }
    });
  }

  html += `>`;

  // render children
  if (typeof children === "string") {
    html += render(children);
  }

  if (!Array.isArray(children) && typeof children !== "string") {
    html += render(children);
  }

  if (Array.isArray(children)) {
    children.forEach((child) => {
      html += render(child);
    });
  }

  html += `</${dom.tagName}/>`;

  return html;
}

export function createElementFromHTML(htmlString) {
  var div = document.createElement("div");
  div.innerHTML = htmlString.trim();

  return div.firstChild;
}

export function updateDomStyle(node, style) {
  Object.keys(style).forEach((styleKey) => {
    if (style && style[styleKey]) {
      node.style.setProperty(styleKey, style[styleKey]);
    }
  });
}
