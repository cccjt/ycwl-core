package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.databind.JavaType;
import com.fasterxml.jackson.databind.cfg.MapperConfig;
import com.fasterxml.jackson.databind.introspect.AnnotatedClass;
import com.fasterxml.jackson.databind.introspect.AnnotatedMember;
import com.fasterxml.jackson.databind.introspect.JacksonAnnotationIntrospector;
import com.fasterxml.jackson.databind.jsontype.TypeResolverBuilder;

/** Redis 仅禁用注解多态，保留 JsonIgnore、JsonProperty 等正常字段保护与映射。 */
final class RedisJsonAnnotationIntrospector extends JacksonAnnotationIntrospector {
    /** 类型固定由可信的应用配置或显式 Class/TypeReference 决定。 */
    @Override public TypeResolverBuilder<?> findTypeResolver(MapperConfig<?> config, AnnotatedClass type, JavaType baseType) {
        return null;
    }

    /** 属性上的 JsonTypeInfo 同样不能让缓存内容选择子类型。 */
    @Override public TypeResolverBuilder<?> findPropertyTypeResolver(MapperConfig<?> config, AnnotatedMember member, JavaType baseType) {
        return null;
    }

    /** 集合元素也采用声明类型，不接受元素内的类名提示。 */
    @Override public TypeResolverBuilder<?> findPropertyContentTypeResolver(MapperConfig<?> config, AnnotatedMember member, JavaType containerType) {
        return null;
    }
}
