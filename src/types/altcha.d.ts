/**
 * Altcha 验证码 widget 的 JSX 类型声明
 * 自托管方案：challenge 由后端 /api/auth/challenge 签发
 * 注意：altcha 3.x widget 用 `challenge` 属性接收 URL 或 JSON（非 `challengeurl`）
 */
import type * as React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'altcha-widget': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement>,
        HTMLElement
      > & {
        /** challenge JSON，或拉取 challenge 的 URL */
        challenge?: string;
        auto?: string;
        name?: string;
        type?: string;
        verifyurl?: string;
      };
    }
  }
}

export {};
