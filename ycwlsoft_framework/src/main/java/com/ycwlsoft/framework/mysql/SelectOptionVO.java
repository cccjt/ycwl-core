package com.ycwlsoft.framework.mysql;

import lombok.Data;

/**
 * @author CCC
 */
@Data
public class SelectOptionVO {

    private Long id;

    private String label;
    private String value;

    public SelectOptionVO() {
    }

    public SelectOptionVO(Long id, String label) {
        this.id = id;
        this.label = label;
    }

    public SelectOptionVO(Long id, String label, String value) {
        this.id = id;
        this.label = label;
        this.value = value;
    }

    @Override
    public boolean equals(Object o) {
        if (o == this) {
            return true;
        }
        if (o instanceof SelectOptionVO) {
            return id.equals(((SelectOptionVO) o).id);
        }
        return false;
    }

    @Override
    public int hashCode() {
        return id.hashCode();
    }
}
