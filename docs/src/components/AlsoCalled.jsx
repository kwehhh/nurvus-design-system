import React from 'react';
import { t } from '../i18n';
import { Tag } from '@nurvus/ui';
import { components } from 'virtual:nurvus-docs';
import { foundBy, calledHref } from '../lib/keywords';

/** How many components the Components page lists for `keyword`: its own filter's count, so the chip and the page agree. */
const countCalled = (keyword) => components.filter((c) => foundBy(c, keyword)).length;

/**
 * A component's other names (src/components/keywords.json), under its opening line: a chip for each, and each a link
 * to the Components page filtered by that name, so a reader who knows the part as a "popup" sees every part that
 * answers to it and can pick the one they meant. A name more than one component answers to shows how many. Screen
 * readers hear the row's label, then each link in full ("Other components called popup, 6 in all").
 */
export default function AlsoCalled({ name, keywords }) {
  if (!keywords || !keywords.length) return null;
  const id = `called-${name}`;
  return (
    <div className="dx-called">
      <span className="dx-called-title" id={ id }>{ t('Also called') }</span>
      <ul className="dx-called-tags" aria-labelledby={ id }>
        { keywords.map((keyword) => {
          const count = countCalled(keyword);
          return (
            <li key={ keyword }>
              <a href={ calledHref(keyword) } title={ count > 1 ? `${count} components are called “${keyword}”: see them` : `See “${keyword}” on the Components page` }>
                <Tag>
                  <span className="dx-sr-only">{ count > 1 ? 'Other components called ' : 'Components called ' }</span>
                  { keyword }
                  { count > 1
                    ? <span className="dx-called-count"><span className="dx-sr-only">, </span>{ count }<span className="dx-sr-only"> in all</span></span>
                    : <span className="dx-sr-only">, this one only</span> }
                </Tag>
              </a>
            </li>
          );
        }) }
      </ul>
    </div>
  );
}
