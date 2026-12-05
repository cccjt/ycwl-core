package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.core.MybatisConfiguration;
import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;
import org.apache.ibatis.builder.MapperBuilderAssistant;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import java.util.List;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

/** 校验公共助手传给持久层的条件，数据库调用只在边界替身。 */
class MapperSafetyTest {
    interface ItemMapper extends BaseMapperX<Item> { }

    static class Item {
        @TableId("item_key") private Long key;
        private String title;
        public Long getKey() { return key; }
        public String getTitle() { return title; }
    }

    @BeforeAll
    static void registerMetadata() {
        TableInfoHelper.initTableInfo(new MapperBuilderAssistant(new MybatisConfiguration(), "test"), Item.class);
    }

    @Test
    @SuppressWarnings({"rawtypes", "unchecked"})
    void fieldUpdateUsesEntityPrimaryKeyMetadata() {
        ItemMapper mapper = mock(ItemMapper.class, CALLS_REAL_METHODS);
        mapper.updateFieldById(7L, Item::getTitle, "changed");
        ArgumentCaptor<Wrapper<Item>> captor = ArgumentCaptor.forClass((Class) Wrapper.class);
        verify(mapper).update(isNull(), captor.capture());
        assertThat(captor.getValue().getSqlSegment()).contains("item_key =");
        assertThat(captor.getValue().getSqlSegment()).doesNotContain("(id =");
    }

    @Test
    void nullPrimaryKeyIsRejectedBeforeUpdate() {
        ItemMapper mapper = mock(ItemMapper.class, CALLS_REAL_METHODS);
        assertThatThrownBy(() -> mapper.updateFieldById(null, Item::getTitle, "changed"))
                .isInstanceOf(IllegalArgumentException.class);
        verify(mapper, never()).update(any(), any());
    }

    @Test
    void emptySelectionDoesNotQueryTheDatabase() {
        ItemMapper mapper = mock(ItemMapper.class, CALLS_REAL_METHODS);
        assertThat(mapper.selectList(Item::getKey, List.of())).isEmpty();
        verify(mapper, never()).selectList(any(Wrapper.class));
    }
}
