/*
  renderer.js — draws the homepage from the <template id="home-template"> in index.html.
  You should not need to edit this file.

  The template uses:
    {{name}}                     fills in a value
    <sc-for list="{{x}}" as="y"> repeats its contents for each item
    <sc-if value="{{x}}">        shows its contents only when x is true
    onClick="{{fn}}"             runs fn when clicked (also onPointerDown, onKeyDown, onChange...)
*/
(function () {
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;
  var EVENT_NAMES = { change: 'input' };

  function lookup(scope, path) {
    var parts = path.trim().split('.');
    var v = scope;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function raw(str, scope) {
    var m = str.match(WHOLE);
    if (m) return lookup(scope, m[1]);
    return str.replace(HOLE, function (_, p) {
      var v = lookup(scope, p);
      return v == null ? '' : String(v);
    });
  }

  function text(str, scope) {
    var v = raw(str, scope);
    return v == null ? '' : String(v);
  }

  function bind(el, handlers) {
    el.__h = handlers || {};
    el.__bound = el.__bound || {};
    Object.keys(el.__h).forEach(function (type) {
      if (el.__bound[type]) return;
      el.__bound[type] = true;
      el.addEventListener(type, function (e) {
        var fn = el.__h[type];
        if (typeof fn === 'function') fn(e);
      });
    });
  }

  function build(node, scope, out) {
    if (node.nodeType === 3) {
      out.push(document.createTextNode(text(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    var kids = node.childNodes;
    var i;

    if (tag === 'sc-for') {
      var list = raw(node.getAttribute('list') || '', scope) || [];
      var as = node.getAttribute('as');
      list.forEach(function (item) {
        var s = Object.create(scope);
        s[as] = item;
        for (var k = 0; k < kids.length; k++) build(kids[k], s, out);
      });
      return;
    }
    if (tag === 'sc-if') {
      if (raw(node.getAttribute('value') || '', scope)) {
        for (i = 0; i < kids.length; i++) build(kids[i], scope, out);
      }
      return;
    }

    var el = document.createElementNS(node.namespaceURI, tag);
    var handlers = {};
    for (i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i];
      var name = a.name;
      if (name.indexOf('hint-') === 0) continue;
      if (/^on/i.test(name) && a.value.indexOf('{{') >= 0) {
        var type = name.slice(2).toLowerCase();
        handlers[EVENT_NAMES[type] || type] = raw(a.value, scope);
        continue;
      }
      el.setAttribute(name, text(a.value, scope));
    }
    if (tag === 'input' && el.hasAttribute('value')) el.value = el.getAttribute('value');
    bind(el, handlers);

    var childOut = [];
    for (i = 0; i < kids.length; i++) build(kids[i], scope, childOut);
    childOut.forEach(function (c) { el.appendChild(c); });
    out.push(el);
  }

  function sameKind(a, b) {
    if (a.nodeType !== b.nodeType) return false;
    if (a.nodeType !== 1) return true;
    return a.localName === b.localName && a.namespaceURI === b.namespaceURI;
  }

  function morph(oldEl, newEl) {
    var i, a;
    var oldAttrs = Array.prototype.slice.call(oldEl.attributes);
    for (i = 0; i < oldAttrs.length; i++) {
      if (!newEl.hasAttribute(oldAttrs[i].name) && !(oldEl.tagName === 'DETAILS' && oldAttrs[i].name === 'open')) oldEl.removeAttribute(oldAttrs[i].name); // a menu stays open when the page redraws
    }
    for (i = 0; i < newEl.attributes.length; i++) {
      a = newEl.attributes[i];
      if (oldEl.getAttribute(a.name) !== a.value) oldEl.setAttribute(a.name, a.value);
    }
    if (oldEl.localName === 'input') {
      var v = newEl.getAttribute('value');
      if (v != null && oldEl !== document.activeElement && oldEl.value !== v) oldEl.value = v;
    }
    bind(oldEl, newEl.__h);
    morphChildren(oldEl, Array.prototype.slice.call(newEl.childNodes));
  }

  function morphChildren(parent, fresh) {
    for (var i = 0; i < fresh.length; i++) {
      var n = fresh[i];
      var o = parent.childNodes[i];
      if (!o) { parent.appendChild(n); continue; }
      if (!sameKind(o, n)) { parent.replaceChild(n, o); continue; }
      if (o.nodeType === 3) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; continue; }
      morph(o, n);
    }
    while (parent.childNodes.length > fresh.length) parent.removeChild(parent.lastChild);
  }

  window.DCLogic = function DCLogic() {};
  window.DCLogic.prototype.setState = function (patch) {
    this.state = Object.assign({}, this.state, patch);
    if (this.__render) this.__render();
  };

  window.mountTemplate = function (Component, template, host) {
    var c = new Component();
    var nodes = Array.prototype.slice.call(template.content.childNodes);
    c.__render = function () {
      var vals = c.renderVals();
      var out = [];
      nodes.forEach(function (n) { build(n, vals, out); });
      morphChildren(host, out);
    };
    c.__render();
    if (typeof c.didMount === 'function') c.didMount();
    return c;
  };
})();
